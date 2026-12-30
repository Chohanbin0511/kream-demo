update family_members
set owner_sub = 'family',
    stage = 'production'
where owner_sub <> 'family'
   or stage <> 'production';

update family_events
set owner_sub = 'family',
    stage = 'production'
where owner_sub <> 'family'
   or stage <> 'production';
