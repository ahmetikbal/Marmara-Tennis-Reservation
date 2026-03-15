-- 1. reservations tablosuna telefon numarası ekleme
ALTER TABLE reservations ADD COLUMN phone_number TEXT NOT NULL DEFAULT '0000000000';
ALTER TABLE reservations ALTER COLUMN phone_number DROP DEFAULT;

-- 2. Yeni book_session fonksiyonu (phone_number destekli)
CREATE OR REPLACE FUNCTION book_session(
    p_session_id UUID,
    p_student_id TEXT,
    p_name_surname TEXT,
    p_phone_number TEXT,
    p_has_racket BOOLEAN
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_session sessions%ROWTYPE;
    v_reservation_id UUID;
BEGIN
    -- A) Kullanıcı bu seansı önceden aldı mı?
    IF EXISTS (
        SELECT 1 FROM reservations 
        WHERE session_id = p_session_id AND student_id = p_student_id
    ) THEN
        RAISE EXCEPTION 'Bu seans için zaten rezervasyonunuz bulunuyor.';
    END IF;

    -- B) Multi-click engellemek için satırı Update için kitle
    SELECT * INTO v_session
    FROM sessions
    WHERE id = p_session_id AND is_active = true
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Seans bulunamadı veya rezervasyona kapalı.';
    END IF;

    -- C) Kapasite Kontrolü ve Düşürülmesi
    IF p_has_racket THEN
        IF v_session.racket_capacity <= 0 THEN
            RAISE EXCEPTION 'Raketli (Raketim Var) kontenjanı dolmuştur.';
        END IF;
        
        UPDATE sessions
        SET racket_capacity = racket_capacity - 1
        WHERE id = p_session_id;
    ELSE
        IF v_session.no_racket_capacity <= 0 THEN
            RAISE EXCEPTION 'Raketsiz (Raketim Yok) kontenjanı dolmuştur.';
        END IF;
        
        UPDATE sessions
        SET no_racket_capacity = no_racket_capacity - 1
        WHERE id = p_session_id;
    END IF;

    -- D) Rezervasyonu ekle
    INSERT INTO reservations (session_id, student_id, name_surname, phone_number, has_racket)
    VALUES (p_session_id, p_student_id, p_name_surname, p_phone_number, p_has_racket)
    RETURNING id INTO v_reservation_id;

    RETURN json_build_object(
        'success', true,
        'reservation_id', v_reservation_id
    );
END;
$$;
