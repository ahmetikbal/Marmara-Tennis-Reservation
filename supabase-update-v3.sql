-- 1. Seanslara Kort (court) sütunu eklenmesi (A, B, C, D)
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS court TEXT DEFAULT 'A';

-- 2. Rezervasyonlara "week_start_date" (Hangi haftaya ait olduğu) sütunu eklenmesi
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS week_start_date DATE;

-- Önceden var olan rezervasyonları bulunduğumuz haftanın pazartesi gününe eşitleyelim (Mevcut veriler bozulmasın)
UPDATE reservations SET week_start_date = '2026-03-16' WHERE week_start_date IS NULL;
ALTER TABLE reservations ALTER COLUMN week_start_date SET NOT NULL;

-- 3. Aynı seansa aynı hafta içinde birden fazla kayıt olmayı engelleyen yeni Unique Constraint
-- Eskisini kaldırıyoruz çünkü artık kullanıcı bir sonraki hafta aynı seansı tekrar alabilir
ALTER TABLE reservations DROP CONSTRAINT IF EXISTS reservations_session_id_student_id_key;
ALTER TABLE reservations ADD CONSTRAINT reservations_session_student_week_key UNIQUE (session_id, student_id, week_start_date);

-- 4. Kapasite hesaplamasını "azaltma (decrement)" yerine dinamik "Sayma (COUNT)" yöntemine geçiren yeni RPC
CREATE OR REPLACE FUNCTION book_session(
    p_session_id UUID,
    p_student_id TEXT,
    p_name_surname TEXT,
    p_phone_number TEXT,
    p_has_racket BOOLEAN,
    p_week_start_date DATE
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_session sessions%ROWTYPE;
    v_reservation_id UUID;
    v_current_racket_count INT;
    v_current_no_racket_count INT;
BEGIN
    -- Kullanıcı bu hafta bu seansı daha önce aldı mı?
    IF EXISTS (
        SELECT 1 FROM reservations 
        WHERE session_id = p_session_id AND student_id = p_student_id AND week_start_date = p_week_start_date
    ) THEN
        RAISE EXCEPTION 'Bu hafta için bu seansa zaten rezervasyonunuz bulunuyor.';
    END IF;

    -- Concurrency check: Seansı bul (Kapasite limitlerini almak için)
    SELECT * INTO v_session
    FROM sessions
    WHERE id = p_session_id AND is_active = true;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Seans bulunamadı veya rezervasyona kapalı.';
    END IF;

    -- Olası yarış durumları için `reservations` tablosunu kilitle (O seans ve hafta için)
    PERFORM 1 FROM reservations WHERE session_id = p_session_id AND week_start_date = p_week_start_date FOR UPDATE;

    -- Aktuel hafta için mevcut kayıt sayılarını say (Total üzerinden kıyaslayacağız)
    SELECT COUNT(*) INTO v_current_racket_count FROM reservations WHERE session_id = p_session_id AND week_start_date = p_week_start_date AND has_racket = true;
    SELECT COUNT(*) INTO v_current_no_racket_count FROM reservations WHERE session_id = p_session_id AND week_start_date = p_week_start_date AND has_racket = false;

    -- Kapasite Kontrolü
    IF p_has_racket THEN
        IF v_current_racket_count >= COALESCE(v_session.total_racket_capacity, v_session.racket_capacity) THEN
            RAISE EXCEPTION 'Raketli (Raketim Var) kontenjanı bu hafta için dolmuştur.';
        END IF;
    ELSE
        IF v_current_no_racket_count >= COALESCE(v_session.total_no_racket_capacity, v_session.no_racket_capacity) THEN
            RAISE EXCEPTION 'Raketsiz (Raketim Yok) kontenjanı bu hafta için dolmuştur.';
        END IF;
    END IF;

    -- Rezervasyonu Ekle
    INSERT INTO reservations (session_id, student_id, name_surname, phone_number, has_racket, week_start_date)
    VALUES (p_session_id, p_student_id, p_name_surname, p_phone_number, p_has_racket, p_week_start_date)
    RETURNING id INTO v_reservation_id;

    RETURN json_build_object(
        'success', true,
        'reservation_id', v_reservation_id
    );
END;
$$;
