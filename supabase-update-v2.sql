-- 1. Trainers tablosuna eklemeler (Profil yönetimi için)
ALTER TABLE trainers ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE trainers ADD COLUMN IF NOT EXISTS photo_url TEXT DEFAULT '/mutenis.jpg';

-- 2. Sessions tablosuna "Total Kapasite" takibi için eklemeler. Seçilen/Total UI'ı için gerekli.
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS total_racket_capacity INT DEFAULT 0;
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS total_no_racket_capacity INT DEFAULT 0;

-- 3. Mevcut session'ların total kapasitelerini şu anki kapasite ile eşitle (Mevcut veriler bozulmasın diye)
UPDATE sessions SET total_racket_capacity = racket_capacity WHERE total_racket_capacity = 0;
UPDATE sessions SET total_no_racket_capacity = no_racket_capacity WHERE total_no_racket_capacity = 0;
