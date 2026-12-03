-- VARNORA — Arts Day 2026 (Santhigiri College of Computer Sciences)
-- Official Offstage Winners Seed Script (28 winners across 9 completed events).
-- Scoring: Rangoli = Group (10 / 6 / 2); all other Offstage events = Individual (5 / 3 / 1).
-- Idempotent: skips any row that already exists with matching (event_id, position, chest_numbers).

with offstage_winners (
  event_id, event_name, category, position, department, participants,
  chest_numbers, score, stage, venue, day, date, time
) as (
  values
    -- Collage Making (Individual: 5 / 3 / 1)
    ('off-d2-collage-making', 'Collage Making', 'individual', '1st', 'Psychology', 'Ann Maria Rogy', '271', 5, 'Off-Stage', 'Seminar Hall', 'Offstage', '01 December 2026', '3:05 PM – 4:05 PM'),
    ('off-d2-collage-making', 'Collage Making', 'individual', '2nd', 'Computer Science', 'Malavika Biju', '279', 3, 'Off-Stage', 'Seminar Hall', 'Offstage', '01 December 2026', '3:05 PM – 4:05 PM'),
    ('off-d2-collage-making', 'Collage Making', 'individual', '3rd', 'Computer Science', 'George Manoj', '278', 1, 'Off-Stage', 'Seminar Hall', 'Offstage', '01 December 2026', '3:05 PM – 4:05 PM'),

    -- Painting (Individual: 5 / 3 / 1)
    ('off-d2-painting', 'Painting', 'individual', '1st', 'Psychology', 'Hanna S Alapatt Mizpah', '166', 5, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '9:45 AM – 10:45 AM'),
    ('off-d2-painting', 'Painting', 'individual', '2nd', 'Animation & Graphic Design', 'Athul', '191', 3, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '9:45 AM – 10:45 AM'),
    ('off-d2-painting', 'Painting', 'individual', '3rd', 'Animation & Graphic Design', 'Sooraj', '193', 1, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '9:45 AM – 10:45 AM'),

    -- Rangoli (Group: 10 / 6 / 2)
    ('off-d2-rangoli', 'Rangoli', 'group', '1st', 'Computer Science', 'Annmary Benny, Archana Ramachandran, Amrita Mayur, Austin Santo, Abhinand Vincent', '201', 10, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '1:30 PM – 3:00 PM'),
    ('off-d2-rangoli', 'Rangoli', 'group', '2nd', 'Commerce', 'Drisya Biju, Anittamol John, Dini Saban, Sreehari Babu, Akhil Vinod', '202', 6, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '1:30 PM – 3:00 PM'),
    ('off-d2-rangoli', 'Rangoli', 'group', '3rd', 'Psychology', 'Ann Maria Rogy, Afra S, Devika R, Janaki Krishna, Sneha S', '200', 2, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '1:30 PM – 3:00 PM'),

    -- Nail Art (Individual points: 5 / 3 / 1)
    ('off-d1-nail-art', 'Nail Art', 'individual', '1st', 'Commerce', 'Adithya, Durkhya', '203', 5, 'Off-Stage', 'Class Room', 'Offstage', '30 November 2026', '9:45 AM – 10:45 AM'),
    ('off-d1-nail-art', 'Nail Art', 'individual', '2nd', 'Management', 'Varsha, Shiya', '201', 3, 'Off-Stage', 'Class Room', 'Offstage', '30 November 2026', '9:45 AM – 10:45 AM'),
    ('off-d1-nail-art', 'Nail Art', 'individual', '3rd', 'Psychology', 'Rachel, Angelina', '205', 1, 'Off-Stage', 'Class Room', 'Offstage', '30 November 2026', '9:45 AM – 10:45 AM'),

    -- Mehandi (Individual points: 5 / 3 / 1)
    ('off-d1-mehandi', 'Mehandi', 'individual', '1st', 'Management', 'Ashna Razak, Ans T. Paikada', '108', 5, 'Off-Stage', 'Class Room', 'Offstage', '30 November 2026', '10:50 AM – 11:50 AM'),
    ('off-d1-mehandi', 'Mehandi', 'individual', '2nd', 'Psychology', 'Sneha, Christy Clare', '105', 3, 'Off-Stage', 'Class Room', 'Offstage', '30 November 2026', '10:50 AM – 11:50 AM'),
    ('off-d1-mehandi', 'Mehandi', 'individual', '3rd', 'Psychology', 'Sreelakshmi, Janaki', '106', 1, 'Off-Stage', 'Class Room', 'Offstage', '30 November 2026', '10:50 AM – 11:50 AM'),

    -- Clay Modelling (Individual: 5 / 3 / 1)
    ('off-d1-clay-modelling', 'Clay Modelling', 'individual', '1st', 'Psychology', 'Anchal Jayaraj', 'A 102', 5, 'Off-Stage', 'Chapel Square', 'Offstage', '30 November 2026', '11:55 AM – 1:55 PM'),
    ('off-d1-clay-modelling', 'Clay Modelling', 'individual', '2nd', 'Psychology', 'Ann Maria Rogy', 'A 104', 3, 'Off-Stage', 'Chapel Square', 'Offstage', '30 November 2026', '11:55 AM – 1:55 PM'),
    ('off-d1-clay-modelling', 'Clay Modelling', 'individual', '3rd', 'Psychology', 'Arul Abhilash', 'A 101', 1, 'Off-Stage', 'Chapel Square', 'Offstage', '30 November 2026', '11:55 AM – 1:55 PM'),

    -- Hair Styling (Individual points: 5 / 3 / 1; 3rd place tie)
    ('off-d2-hair-styling', 'Hair Styling', 'individual', '1st', 'Social Work', 'Fathima, Harikrishna', '128', 5, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '10:45 AM – 11:45 AM'),
    ('off-d2-hair-styling', 'Hair Styling', 'individual', '2nd', 'Social Work', 'Elizabeth, Anna Rose', '130', 3, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '10:45 AM – 11:45 AM'),
    ('off-d2-hair-styling', 'Hair Styling', 'individual', '3rd', 'Psychology', 'Sreelakshmi, Janaki', '126', 1, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '10:45 AM – 11:45 AM'),
    ('off-d2-hair-styling', 'Hair Styling', 'individual', '3rd', 'Psychology', 'Annmariya Rogy, Poriya', '127', 1, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '10:45 AM – 11:45 AM'),

    -- Cartooning (Individual: 5 / 3 / 1)
    ('off-d2-cartooning', 'Cartooning', 'individual', '1st', 'Animation & Graphic Design', 'Athuldev', '152', 5, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '11:50 AM – 12:50 PM'),
    ('off-d2-cartooning', 'Cartooning', 'individual', '2nd', 'Social Work', 'Adarsh Shaji Giby', '144', 3, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '11:50 AM – 12:50 PM'),
    ('off-d2-cartooning', 'Cartooning', 'individual', '3rd', 'Animation & Graphic Design', 'Erin Binuraj', '153', 1, 'Off-Stage', 'Class Room', 'Offstage', '01 December 2026', '11:50 AM – 12:50 PM'),

    -- Face Painting (Individual points: 5 / 3 / 1)
    ('off-d1-face-painting', 'Face Painting', 'individual', '1st', 'Commerce', 'Durkhya, Adithya NS', '116', 5, 'Off-Stage', 'Class Room', 'Offstage', '30 November 2026', '3:20 PM – 4:20 PM'),
    ('off-d1-face-painting', 'Face Painting', 'individual', '2nd', 'Animation & Graphic Design', 'Athuldev AS, Viswajith MS', '121', 3, 'Off-Stage', 'Class Room', 'Offstage', '30 November 2026', '3:20 PM – 4:20 PM'),
    ('off-d1-face-painting', 'Face Painting', 'individual', '3rd', 'Commerce', 'Teena Binoy, Alona Joby', '127', 1, 'Off-Stage', 'Class Room', 'Offstage', '30 November 2026', '3:20 PM – 4:20 PM')
)
insert into public.event_results (
  event_id, event_name, category, position, department, participants,
  chest_numbers, score, stage, venue, day, date, time
)
select
  w.event_id, w.event_name, w.category, w.position, w.department, w.participants,
  w.chest_numbers, w.score, w.stage, w.venue, w.day, w.date, w.time
from offstage_winners w
where not exists (
  select 1
  from public.event_results e
  where e.event_id = w.event_id
    and e.position = w.position
    and lower(trim(e.chest_numbers)) = lower(trim(w.chest_numbers))
);
