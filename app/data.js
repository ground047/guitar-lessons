// Rootlight lesson data, from PLAN.md and VIDEOS.md (plan v2).
const PHASES = [
  {n:1, name:'Triads on the top strings', sub:'Chords on G, B and high E'},
  {n:2, name:'Middle strings, worship parts', sub:'Double stops, sus and drones'},
  {n:3, name:'Colour notes in the boxes', sub:'New sounds inside your boxes'},
  {n:4, name:'Connecting and phrasing', sub:'Travel the neck, triplet feel'}
];

const MAPS = {
  1:'Natural notes on the low E and A strings, frets 0-12. Pick a note, find it on both strings, say it out loud.',
  3:'Octave shapes. From a root on the E or A string: two strings over, two frets up. Crossing onto the B string adds one fret.',
  5:'One note on all six strings, in this order: C F Bb Eb Ab Db Gb B E A D G. Low to high and back.',
  7:'Nearest triad. Draw a chord name, keep your hand where it is, and find that chord\'s triad on either string set within two frets.',
  13:'Find the 3rd. Draw a chord, find its triad near your hand, then point to just the 3rd.',
  19:'Two-string tour. Play A minor pentatonic on just two adjacent strings, from the lowest fret to fret 17 and back.'
};
function mapShort(n){return n<=2?'Natural notes on E and A':n<=4?'Octave shapes':n<=6?'One note, all six strings':n<=12?'Nearest triad':n<=18?'Find the 3rd':'Two-string tour'}
function mapFor(n){
  if(n<=2) return MAPS[1]; if(n<=4) return MAPS[3]; if(n<=6) return MAPS[5];
  if(n<=12) return MAPS[7]; if(n<=18) return MAPS[13]; return MAPS[19];
}

const YT = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);

// tool: what the "Try it" fretboard shows for the step
const STEPS = [
 {n:1, title:'Meet the triad', video:['JustinGuitar','Introduction to Triads','https://justinguitar.com/guitar-lessons/first-triads-4b-005','12 min'],
  lede:'Three A major shapes on the G, B and high E strings, and where the root sits in each.', learnTitle:'Three notes, three shapes', mins:2,
  learn:['A triad is just three notes: the <b class="lr">root</b>, the <b class="lb">3rd</b> and the <b class="lw5">5th</b>. Every major chord you\'ve played is built from those three notes, repeated across six strings.',
   'On the G, B and high E strings each major chord has three shapes: same notes, different order. What changes is where the root sits: on the bottom, on top, or in the middle.',
   'Find the root and you\'ve found the chord. Root on the bottom is the top of your A-shape barre. Root on top is the top of your E-shape barre. Root in the middle is the open D shape moved up.'],
  drill:'The three A major shapes, up the neck and back. Name root, 3rd and 5th in each.', drillNote:'6-5-5 → 9-10-9 → 14-14-12',
  play:'Strum each shape over an A drone or backing track.',
  tool:{type:'triads', set:'top', chords:['A']}},
 {n:2, title:'D and E up the neck', video:['JustinGuitar','Triad Chords 1 of 3','https://justinguitar.com/guitar-lessons/triad-chords-1-3-ch-008'],
  learn:['Same three shapes, new roots. Move them to D and E and you have the I, IV and V of a blues in A.',
   'You do not have to travel far. A at 6-5-5, D at 7-7-5 and E at 9-9-7 all sit between frets 4 and 9.'],
  drill:'Same for D and E. Then A, D, E without leaving frets 4-9: 6-5-5, 7-7-5, 9-9-7.',
  play:'12-bar blues in A using only those three shapes.',
  tool:{type:'triads', set:'top', chords:['A','D','E'], zone:[4,9]}},
 {n:3, title:'Minor triads', video:['JustinGuitar','Triad Chord Grips','https://justinguitar.com/guitar-lessons/triad-chord-grips-im-151'],
  learn:['Minor is one fret away. Find the blue 3rd in any major shape and lower it one fret.',
   'A minor on the top strings is 14-13-12, 5-5-5 and 9-10-8.'],
  drill:'The three minor shapes for Am, Dm and Em.',
  play:'Am to Dm to Em vamp, changing to the closest shape each time.',
  tool:{type:'triads', set:'top', chords:['Am','Dm','Em']}},
 {n:4, title:'Four chords, one zone', video:['JustinGuitar','A Shape Barre Chords: Triads','https://justinguitar.com/guitar-lessons/a-shape-barre-chords-triads-ash-007'],
  learn:['G, D, Em and C all live between frets 5 and 9. Instead of jumping to a new barre, pick the nearest shape.',
   'This is the move that makes a song feel like it lives in one place on the neck.'],
  drill:'G, D, Em, C in one zone: 7-8-7, 7-7-5, 9-8-7, 9-8-8.',
  play:'The same progression in a second zone, starting from G at 12-12-10.',
  tool:{type:'triads', set:'top', chords:['G','D','Em','C'], zone:[5,9]}},
 {n:5, title:'Arpeggiate the shapes', video:null, search:'arpeggiate triads guitar rhythm part',
  learn:['Play the triad notes one at a time instead of strumming. Steady eighth notes turn a chord into a part.'],
  drill:'Arpeggiate the step 4 shapes in steady eighth notes.',
  play:'Play them over a song you know in G, in place of the open chords.',
  tool:{type:'triads', set:'top', chords:['G','D','Em','C'], zone:[5,9]}},
 {n:6, title:'Triads over a 12-bar', video:['JustinGuitar','Vintage Club #18: Triads in the Blues','https://justinguitar.com/guitar-lessons/vintage-club-18-triads-in-the-blues-cla-075','watch the first 15 min'],
  learn:['The notes of the chord playing right now are the strongest notes to land on. Solo with only the A, D and E triad notes, then let your pentatonic licks back in and finish phrases on a triad note.'],
  drill:'Over a 12-bar blues in A, solo with only the notes of the A, D and E triads.',
  play:'Same, then let pentatonic licks back in and land each phrase on a triad note.',
  tool:{type:'triads', set:'top', chords:['A','D','E']}},
 {n:7, title:'Middle-string triads', video:null, search:'triads D G B strings guitar lesson',
  learn:['Same three notes on the D, G and B strings. Warmer and fuller, and the root position shape is the top of the E-shape barre.'],
  drill:'The three major shapes on D, G, B for A, then D and E.',
  play:'12-bar blues in A on this string set.',
  tool:{type:'triads', set:'mid', chords:['A','D','E']}},
 {n:8, title:'Minor on the middle strings', video:null, search:'triads D G B strings guitar lesson',
  learn:['Minor shapes on the middle strings, then G, D, Em and C in one zone. Switching between top and middle sets is what connects the neck.'],
  drill:'Minor shapes, then G, D, Em, C in one zone on this string set.',
  play:'Switch between top and middle string sets every four bars.',
  tool:{type:'triads', set:'mid', chords:['G','D','Em','C','Am','Dm']}},
 {n:9, title:'Sus moves', video:['JustinGuitar','Beginner Sus Chords','https://justinguitar.com/guitar-lessons/beginner-sus-chords-bg-1102'],
  learn:['Move one note of a triad. The 3rd goes up to the 4th for sus4, or down to the 2nd for sus2. Worship parts lean on these moves.'],
  drill:'From A at 9-10-9: sus4 is 9-10-10, sus2 is 9-10-7. From D at 7-7-5: sus4 is 7-8-5, sus2 is 7-5-5.',
  play:'Hold each chord for a bar and move sus4, major, sus2, major.',
  tool:{type:'grips', strings:'G-B-E', items:[
    ['A',[[2,9],[1,10],[0,9]]],['Asus4',[[2,9],[1,10],[0,10]]],['Asus2',[[2,9],[1,10],[0,7]]],
    ['D',[[2,7],[1,7],[0,5]]],['Dsus4',[[2,7],[1,8],[0,5]]],['Dsus2',[[2,7],[1,5],[0,5]]]], root:{A:9,D:2}}},
 {n:10, title:'Double stops in 6ths', video:null, search:'hendrix style rhythm guitar double stops lesson',
  learn:['Two notes, on the G and high E strings, walking up the A major scale. Same fret, or high E one fret lower. That is the Hendrix fill sound.'],
  drill:'Double stops in 6ths on the G and high E strings, walked up the A major scale.',
  play:'Fill the gaps between chords in a slow blues with 6ths.',
  tool:{type:'grips', strings:'G and E', items:[[2,2],[4,4],[6,5],[7,7],[9,9],[11,10],[13,12],[14,14]].map((p,i)=>[String(i+1),[[2,p[0]],[0,p[1]]]]), key:'A'}},
 {n:11, title:'Open-string drones in E', video:null, search:'worship electric guitar open string voicings key of E',
  learn:['Fret two notes on the D and G strings and let the open B and high E ring. A big sound with almost no work, in the key of E.'],
  drill:'Fret only the D and G strings: 2-1 (E), 7-6 (A), 9-8 (B), 11-9 (C#m).',
  play:'Play E, B, C#m, A this way with slow, even strums.',
  tool:{type:'grips', strings:'D-G-B-E', items:[
    ['E',[[3,2],[2,1],[1,0],[0,0]]],['A',[[3,7],[2,6],[1,0],[0,0]]],['B',[[3,9],[2,8],[1,0],[0,0]]],['C#m',[[3,11],[2,9],[1,0],[0,0]]]], key:'E'}},
 {n:12, title:'Your worship part', video:['Church Collective','Electric guitar swells in worship music','https://thechurchcollective.com/tutorial/electric-guitar-swells-in-worship-music/'],
  learn:['In a band the acoustic and keys cover the full chord. The electric sits above them: two or three notes, high on the neck, held or picked slowly.'],
  drill:'Take one worship song you already play and rebuild the part using only strings 1-4 above the 5th fret.',
  play:'Play it along with the recording.',
  tool:{type:'triads', set:'top', chords:['G','C','D','Em','E','A','B']}},
 {n:13, title:'The major 3rd', video:['JustinGuitar','Using the Blues Hybrid Scale','https://justinguitar.com/guitar-lessons/using-the-blues-hybrid-scale-im-143'],
  learn:['Add the major 3rd to your minor box. In A it is C#, G string fret 6. Slide or hammer into it from fret 5. This is the B.B. King note.'],
  drill:'Take five licks you already play. Wherever one hits C on the G string, slide it up to C#.',
  play:'Over a one-chord A7 track, end every phrase on C#.',
  tool:{type:'scale', root:'A', scales:['hybrid','minor']}},
 {n:14, title:'Major meets minor', video:['Blues Guitar Institute','Mix major and minor pentatonics like B.B. King','https://www.bluesguitarinstitute.com/mix-major-and-minor-pentatonics-like-bb-king'],
  learn:['The major pentatonic is your box 1 shape moved down three frets. In A, that is fret 2. Ask a question in the minor box and answer it in the major.'],
  drill:'A major pentatonic at fret 2. Play a minor phrase at fret 5, answer it with a major phrase at fret 2.',
  play:'12-bar blues in A, minor question and major answer on each line.',
  tool:{type:'scale', root:'A', scales:['major','minor']}},
 {n:15, title:'Switch with the chords', video:['Active Melody','Mixing the major and minor pentatonic scales','https://www.activemelody.com/lesson/rock-blues-guitar-lead-mixing-major-minor-pentatonic-scales/'],
  learn:['Major pentatonic over the A chord, minor pentatonic over D and E. C# clashes with D7, which has a C natural, so the minor box takes over there.'],
  drill:'Major pentatonic over the A chord, minor pentatonic over D and E.',
  play:'Full 12-bar, switching with the changes.',
  tool:{type:'scale', root:'A', scales:['major','minor']}},
 {n:16, title:'Add the 6th', video:null, search:'dorian minor pentatonic add 6th santana lesson',
  learn:['Add F# (the 6th) and B (the 2nd) to the 5th-fret box. Over Am to D, that is the Santana sound.'],
  drill:'Add F# and B to the 5th-fret box.',
  play:'Am to D vamp. This is A Dorian.',
  tool:{type:'scale', root:'A', scales:['dorian','minor']}},
 {n:17, title:'Chromatic passing notes', video:null, search:'chromatic passing notes blues guitar lesson',
  learn:['Two connectors: C to C# on the G string, and D, Eb, E on the A string. Pass through them, do not stop on them.'],
  drill:'Use C to C# on the G string and D, Eb, E on the A string as connectors inside licks.',
  play:'Slow blues in A, one chromatic move per phrase.',
  tool:{type:'scale', root:'A', scales:['blues','hybrid']}},
 {n:18, title:'Target the 3rd', video:['Active Melody','Triangle and square: major and minor pentatonic blues','https://activemelody.com/lesson/visualize-a-triangle-and-square-to-play-major-minor-pentatonic-blues-easy-blues-guitar-ep380'],
  learn:['Land on the 3rd of each chord as it arrives: C# over A7, F# over D7, G# over E7. The chord finder shows every 3rd in blue.'],
  drill:'Land on the 3rd of each chord: C# over A7, F# over D7, G# over E7 (D string, fret 6).',
  play:'12-bar blues, one target note per chord change.',
  tool:{type:'triads', set:'top', chords:['A7','D7','E7']}},
 {n:19, title:'Slide between boxes', video:null, search:'connect pentatonic boxes slides guitar lesson',
  learn:['Travel along the strings instead of across a box. In A minor pentatonic: G string 7 to 9, B string 8 to 10.'],
  drill:'Find one slide into each neighbouring box.',
  play:'Solo on two strings only, the whole length of the neck.',
  tool:{type:'scale', root:'A', scales:['minor']}},
 {n:20, title:'The B.B. King box', video:null, search:'BB King box guitar lesson',
  learn:['A small area at frets 9-12 on the top three strings. First finger on A at B string fret 10. Bend B string fret 12 up a half or whole step.'],
  drill:'Notes at frets 10 and 12 on B and high E, frets 9 and 11 on G. Bend B string fret 12.',
  play:'12-bar blues in A using only this box.',
  tool:{type:'grips', strings:'G-B-E', items:[['B.B. box',[[2,9],[2,11],[1,10],[1,12],[0,10],[0,12]]]], key:'A', arp:true}},
 {n:21, title:'Triplet feel', video:['JustinGuitar','Shuffle Grooves and Strumming','https://justinguitar.com/guitar-lessons/shuffle-grooves-strumming-bg-1302','14 min'],
  learn:['Count "1-trip-let". Play box 1 in eighth-note triplets at 60 bpm, then a shuffle: the first and third note of each triplet.'],
  drill:'Box 1 in eighth-note triplets at 60 bpm, then a shuffle.',
  play:'Slow 12/8 blues backing track, simple phrases locked to the triplet.',
  tool:{type:'scale', root:'A', scales:['minor']}},
 {n:22, title:'Sequences', video:null, search:'pentatonic sequences groups of three four guitar',
  learn:['Play the pentatonic in groups of three, then four, up and down. Drop one into a solo as a run between phrases.'],
  drill:'The pentatonic in groups of three, then four, ascending and descending.',
  play:'Drop one short sequence into a solo as a run between phrases.',
  tool:{type:'scale', root:'A', scales:['minor']}},
 {n:23, title:'Call and response', video:null, search:'blues guitar phrasing call and response lesson',
  learn:['Play a two-bar phrase, then rest two bars. Sing a line first, then play what you sang.'],
  drill:'Play a two-bar phrase, rest two bars. Sing a line first, then play it.',
  play:'Call and response with yourself over a full 12-bar.',
  tool:{type:'scale', root:'A', scales:['minor','major']}},
 {n:24, title:'Record and compare', video:null, search:'blues guitar solo 12 bar A backing track',
  learn:['Record a 12-bar blues solo in A and a high-neck rhythm part for a song in G or E. Compare with your step 2 recording and choose what to repeat.'],
  drill:'Record a 12-bar blues solo in A, and a high-neck rhythm part for a song in G or E.',
  play:'Compare with your step 2 recording and choose what to repeat.',
  tool:{type:'scale', root:'A', scales:['minor','major','hybrid']}}
];
STEPS.forEach(s=>{ s.phase = Math.ceil(s.n/6); });

const CHECKPOINTS = {
  1:['Play any major or minor chord from A, C, D, E, G, F on the top strings in all three places.','Find any natural note on all six strings in under 20 seconds.','A 12-bar in A using only triads, recorded.'],
  2:['G, D, Em, C in three zones, switching string sets every bar.','A drawn key: play I, IV, V as triads without stopping.','The rebuilt worship part, along with the recording.'],
  3:['A 12-bar in A that lands on the 3rd at each chord change.','The same in E.','An A Dorian vamp solo that uses the 6th on purpose.'],
  4:['A 12-bar blues solo in A and a high-neck rhythm part, recorded.','A 2-minute solo that uses at least three positions on the neck.']
};

// Chord chart (low E to high E; -1 = don't play)
const CHART = [
  {name:'Open chords', sub:'The first chords everyone learns.', items:[
    ['C','C','maj',[-1,3,2,0,1,0]],['A','A','maj',[-1,0,2,2,2,0]],['G','G','maj',[3,2,0,0,0,3]],['E','E','maj',[0,2,2,1,0,0]],
    ['D','D','maj',[-1,-1,0,2,3,2]],['Am','A','m',[-1,0,2,2,1,0]],['Em','E','m',[0,2,2,0,0,0]],['Dm','D','m',[-1,-1,0,2,3,1]]]},
  {name:'Blues 7ths', sub:'The sound of a 12-bar. The purple dot is the flat 7.', items:[
    ['A7','A','7',[-1,0,2,0,2,0]],['D7','D','7',[-1,-1,0,2,1,2]],['E7','E','7',[0,2,0,1,0,0]],['B7','B','7',[-1,2,1,2,0,2]]]},
  {name:'Moveable barre shapes', sub:'Shown at fret 1 (F and Bb). Slide them anywhere: the orange square names the chord.', items:[
    ['E shape','F','maj',[1,3,3,2,1,1]],['E minor shape','F','m',[1,3,3,1,1,1]],['A shape','Bb','maj',[-1,1,3,3,3,1]],['A minor shape','Bb','m',[-1,1,3,3,2,1]],
    ['E7 shape','F','7',[1,3,1,2,1,1]],['A7 shape','Bb','7',[-1,1,3,1,3,1]]]}
];
