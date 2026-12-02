# Build31 — Face Visibility / Medievalbase Ghost Arena / Ten Harvest

- Every dragon rig keeps its PNG face layer in the foreground. Species anatomy, lore crests, and Eclipsor overlays remain behind the face so eyes and muzzle stay visible.
- Arena fights use three player-owned dragon UIDs selected from the local roster. Enemy AI uses elemental actions, healing, poison, stun, armor, weakening, and attack boosts.
- Adds the annual Ten Harvest Festival, active from December 1 00:00 through December 31 23:59 in the player's local calendar. Arena victories during the event award 10 points. Milestones: 20 points (festival crest), 50 points (10 gems), 100 points (Ten egg / Ten dragon reward).

## Server setup

- The AI arena reads the existing `public.arena_profiles` roster records. Players must register the three selected dragons with the new **この3体をMEDIEVALBASEに登録** button. Other registered rosters then appear as AI-controlled ghost opponents.
- Existing profile RLS already allows authenticated users to read arena profiles; the client only selects `display_name`, `roster`, `power`, and `wins`.
