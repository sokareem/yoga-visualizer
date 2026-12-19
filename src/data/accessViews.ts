// Practice views for real bodies: a standard view, a chair-and-seated view,
// and a wall-and-props view. Each pose has a short option for both views.
// Options are general movement teaching cues built from the pose's own
// modifications; they are not medical or physiotherapy advice. Some shapes
// are marked skip in a view when there is no safe version with that support.

export type PracticeViewId = "standard" | "chair" | "supported";

export interface PracticeViewDef {
  id: PracticeViewId;
  label: string;
  short: string;
  description: string;
}

export interface AccessOption {
  cue: string;
  skip?: boolean;
}

export interface PoseAccess {
  chair: AccessOption;
  supported: AccessOption;
}

export const PRACTICE_VIEWS: PracticeViewDef[] = [
  {
    id: "standard",
    label: "Standard",
    short: "Standard",
    description: "The library pose with its usual modifications.",
  },
  {
    id: "chair",
    label: "Chair and seated",
    short: "Chair",
    description:
      "A seated or chair-supported version of each pose. Many standing shapes become a seated movement on a chair.",
  },
  {
    id: "supported",
    label: "Wall and props",
    short: "Wall and props",
    description:
      "A version with a wall, blocks, blankets, a strap, or a bolster. Poses with no safe supported version are marked skip.",
  },
];

export const PRACTICE_VIEW_NOTE =
  "Practice views are general movement options, not medical or physiotherapy advice. Every pose keeps its own breath cue and safety notes. Skip any shape that does not feel safe today, and talk to a doctor or qualified teacher if you are unsure.";

export const PRACTICE_VIEW_SHORT_NOTE =
  "Chair and wall/prop options are general teaching cues, not a personal plan.";

const A = (cue: string, skip = false): AccessOption => (skip ? { cue, skip: true } : { cue });

export const POSE_ACCESS: Record<string, PoseAccess> = {
  tadasana: {
    chair: A("Sit tall on the front half of a chair, feet flat and hands on the thighs. Lift the spine and breathe slowly."),
    supported: A("Stand with your back near a wall for alignment feedback, or keep the feet hip-width and rest the hands on a wall."),
  },
  "virabhadrasana-i": {
    chair: A("Sit sideways on a chair and turn the torso toward the front. Lift one arm or both arms only if the shoulders are easy."),
    supported: A("Shorten the stance, keep the hands on the front thigh, and rest the back knee on a folded blanket."),
  },
  "virabhadrasana-ii": {
    chair: A("Sit sideways on a chair, face forward, and open one arm forward and one back. Keep the spine tall."),
    supported: A("Shorten the stance, keep the hands on the hips, lower the back knee, and stand near a wall if balance is unsure."),
  },
  vrksasana: {
    chair: A("Sit tall on a chair with feet flat. Lift one foot a little off the floor, or hold the chair seat for support."),
    supported: A("Stand facing a wall or holding the back of a chair. Rest the toes on the floor, not on the calf."),
  },
  utkatasana: {
    chair: A("From a chair, press through the feet and lift the hips a few inches off the seat with the arms forward. Return to sitting."),
    supported: A("Keep the hips high (quarter chair), back near a wall, hands at the heart."),
  },
  trikonasana: {
    chair: A("Sit sideways on a chair with the legs wide. Bend to one side and rest the lower hand on the thigh or knee; keep the chest open."),
    supported: A("Rest the bottom hand on a block or shin, shorten the stance, and keep the gaze forward."),
  },
  "virabhadrasana-iii": {
    chair: A("Sit tall on a chair and lift one leg straight forward. Lean the torso forward only a little and hold the seat for balance."),
    supported: A("Stand behind a chair with hands on the backrest, or place the hands on a wall. Keep the back toes on the floor."),
  },
  anjaneyasana: {
    chair: A("Sit on the front of a chair and step one foot back with the heel up. Keep the hands on the front thigh or the chair seat."),
    supported: A("Pad the back knee with a blanket, keep the hands on blocks or the front thigh, and shorten the lunge."),
  },
  garudasana: {
    chair: A("Sit tall on a chair with feet flat. Cross one thigh over the other and bring opposite shoulders toward each other; no need to hook."),
    supported: A("Use a wall for balance, cross the legs without hooking the foot, and touch opposite shoulders instead of hooking the arms."),
  },
  uttanasana: {
    chair: A("Sit on a chair, hinge forward from the hips with a long spine, and rest the hands on the knees or thighs."),
    supported: A("Bend the knees generously, rest the hands on blocks or a chair seat, and fold with the back near a wall."),
  },
  "adho-mukha-svanasana": {
    chair: A("Sit and fold forward with the knees bent and hands on the thighs. Or rest the forearms on a chair seat with a flat back."),
    supported: A("Bend the knees generously, place blocks under the hands, or do half dog with the hands on a wall."),
  },
  balasana: {
    chair: A("Sit on a chair, lean forward, and rest the forearms on the thighs or a table. Let the head and neck soften."),
    supported: A("Rest a blanket between the hips and heels, widen the knees around a pillow, and rest the forehead on blocks or the forearms."),
  },
  bhujangasana: {
    chair: A("Sit tall on a chair and gently arch the upper back with the hands on the hips or the chair back. Keep the neck long."),
    supported: A("Stay low on the forearms (baby cobra), place a cushion under the hips, and keep the hands slightly wider."),
  },
  "setu-bandhasana": {
    chair: A("Sit on the front of the chair with hands on the seat, and lift the hips slightly if it is easy. Or simply sit tall and breathe."),
    supported: A("Place a block under the sacrum (supported bridge), or keep the hips lower and lift one leg at a time."),
  },
  "marjaryasana-bitilasana": {
    chair: A("Sit on a chair with hands on the thighs. Round and arch the spine slowly as you breathe in and out."),
    supported: A("Take a smaller range of motion and place a towel or blanket under the knees."),
  },
  savasana: {
    chair: A("Sit back in a chair with feet flat and hands on the thighs. Let the eyes close or soften, and stay as long as feels good."),
    supported: A("Lie down, place a bolster under the knees, cover with a blanket, and support the neck with a folded towel."),
  },
  "viparita-karani": {
    chair: A("Lie on the floor and rest the calves on the seat of a chair. Pad under the hips if you like."),
    supported: A("Place a folded blanket under the hips and move slightly away from the wall, or lie with the legs on a chair."),
  },
  salabhasana: {
    chair: A("Sit tall on a chair and gently draw the shoulders back with the elbows behind you, without arching hard."),
    supported: A("Lift only one leg at a time, keep the hands beside the body, and place a folded blanket under the hips."),
  },
  "supta-matsyendrasana": {
    chair: A("Sit sideways on a chair and turn gently toward the chair back. Keep the spine tall and the twist small."),
    supported: A("Place a pillow under the knee, keep the top knee pointing up, and hold the knee instead of twisting far."),
  },
  paschimottanasana: {
    chair: A("Sit on a chair, extend one leg forward with the heel down, and hinge forward with a long spine and hands on the shin."),
    supported: A("Bend the knees, loop a belt around the feet, and sit on a folded blanket."),
  },
  sukhasana: {
    chair: A("Sit on a chair with feet flat and hands on the thighs. That is the full shape."),
    supported: A("Sit on a folded blanket or cushion and support the knees with blocks."),
  },
  dandasana: {
    chair: A("Sit tall on a chair with feet flat and hands beside the hips. Lengthen the spine upward."),
    supported: A("Sit on a folded blanket on the floor, bend the knees slightly, and press the hands beside the hips."),
  },
  navasana: {
    chair: A("Sit tall on a chair and lift one thigh at a time while holding the chair seat. Or lean back a little with hands on the thighs."),
    supported: A("Keep the feet on the floor (half boat), bend the knees, and hold behind the thighs."),
  },
  "ardha-matsyendrasana": {
    chair: A("Sit sideways on a chair and turn toward the backrest with hands on the seat or back. Keep the twist gentle."),
    supported: A("Sit on a folded blanket, keep the bottom leg straight, and use a gentler twist with hands at the heart."),
  },
  "baddha-konasana": {
    chair: A("Sit on a chair with feet wide and hands on the inner thighs or knees. Keep the back tall and let the hips open gently."),
    supported: A("Place blocks under the knees, move the feet farther from the body, and sit on a folded blanket."),
  },
  "ardha-chandrasana": {
    chair: A("Stand behind a chair, hold the backrest, and lift one leg back as you hinge forward a little. Keep the hips square."),
    supported: A("Rest the bottom hand on a block or the shin, and stand with the back near a wall for balance."),
  },
  "parivrtta-trikonasana": {
    chair: A("Sit sideways on a chair with legs apart, twist gently, and rest the lower hand on the thigh or chair leg."),
    supported: A("Use a block under the bottom hand, and keep the back heel lifted or shorten the stance."),
  },
  "prasarita-padottanasana": {
    chair: A("Sit on a chair with feet wide, hinge forward with a flat back, and rest the hands on the thighs or chair seat."),
    supported: A("Bend the knees and rest the hands on blocks, or take a half fold with hands on the hips."),
  },
  parsvakonasana: {
    chair: A("Sit sideways on a chair with legs wide, rest the front forearm on the thigh, and reach the top arm up or forward."),
    supported: A("Rest the bottom forearm on the front thigh and keep the bottom hand on a block; shorten the stance."),
  },
  malasana: {
    chair: A("Sit on a chair with feet wide, elbows inside the knees, and hands at the heart. That gives the same hip opening."),
    supported: A("Sit on a block or blanket to raise the hips, and keep a rolled blanket under the heels."),
  },
  natarajasana: {
    chair: A("Stand behind a chair and hold the backrest. Lift one heel back a little and keep the torso upright; no need to hold the foot."),
    supported: A("Use a wall for balance, hold the foot with a strap, and keep the lifted leg lower."),
  },
  "urdhva-hastasana": {
    chair: A("Sit tall on a chair and reach the arms up or out to a V as you breathe in."),
    supported: A("Keep the arms shoulder-width apart or lower them to a V, or do the pose seated on a chair."),
  },
  "parivrtta-baddha-parsvakonasana": {
    chair: A("Sit sideways on a chair and do a gentle seated twist with hands at the chest. Leave out the bind."),
    supported: A("Skip the full bound twist. Use a gentle seated twist or Extended Side Angle with a block.", true),
  },
  kakasana: {
    chair: A("Skip Crow. Sit on a chair, lean forward, and lift one foot at a time with hands on the knees.", true),
    supported: A("Skip Crow. Practise lifting one foot at a time from a squat with a block under the feet, or do a plank with hands on a chair.", true),
  },
  "chaturanga-dandasana": {
    chair: A("Place the hands on the seat of a sturdy chair and lean forward in a standing plank. Keep the body in one line."),
    supported: A("Lower the knees to the floor, place the hands on blocks, or use a wall for the plank line."),
  },
  "urdhva-mukha-svanasana": {
    chair: A("Sit tall on a chair with hands on the lower back or chair back, and gently lift the chest with a long neck."),
    supported: A("Use a low cobra with elbows bent, or place the hands on blocks to reduce wrist extension."),
  },
  dhanurasana: {
    chair: A("Sit tall on a chair and gently draw the elbows back, opening the chest without holding the feet."),
    supported: A("Hold one ankle at a time or use a strap, and press the thighs down onto a folded blanket."),
  },
  ustrasana: {
    chair: A("Sit on a chair and lean back gently with hands on the lower back or the chair back. Keep the neck easy."),
    supported: A("Keep the hands on the lower back or a block behind the feet, curl the toes under, and lift the heels."),
  },
  matsyasana: {
    chair: A("Sit tall on a chair and draw the shoulder blades together as you breathe in, without tipping the head back."),
    supported: A("Lie on the back with a bolster under the spine and no head tilt, knees bent and feet on the floor."),
  },
  halasana: {
    chair: A("Skip Plow. Sit on a chair and fold forward with hands on the thighs instead.", true),
    supported: A("Skip Plow. Rest the legs on a chair or wall instead, and support the back with blankets.", true),
  },
  sarvangasana: {
    chair: A("Skip Shoulder Stand. Sit on a chair and breathe slowly, or rest the legs on another chair in front of you.", true),
    supported: A("Skip Shoulder Stand. Use Legs-Up-the-Wall instead.", true),
  },
  "urdhva-dhanurasana": {
    chair: A("Skip Wheel. Sit on a chair with hands on the lower back, or practise a gentle bridge on the floor.", true),
    supported: A("Skip the full Wheel. Use a supported bridge with a block, or a chair-supported wheel only with a teacher.", true),
  },
  "supta-baddha-konasana": {
    chair: A("Sit on a chair with feet wide and let the knees fall open, hands on the thighs or knees."),
    supported: A("Place blocks or cushions under the knees, and support the head and spine on a bolster or folded blanket."),
  },
  "eka-pada-rajakapotasana": {
    chair: A("Sit sideways on a chair, cross one ankle over the opposite thigh, and hinge forward gently."),
    supported: A("Practise Sleeping Pigeon (hips only) on the floor, use a strap for any back foot, and keep the torso upright on blocks."),
  },
  sirsasana: {
    chair: A("Skip Headstand. Sit tall on a chair and rest the forearms on a table, or do a seated forward fold.", true),
    supported: A("Skip Headstand. Use Legs-Up-the-Wall instead, or practise a wall-supported shape with a qualified teacher.", true),
  },
  "janu-sirsasana": {
    chair: A("Sit on a chair, extend one leg forward with the heel down, and hinge toward it with a long spine and hands on the shin."),
    supported: A("Loop a strap around the extended foot, and sit on a folded blanket to lift the hips."),
  },
  "upavistha-konasana": {
    chair: A("Sit on a chair with feet wide and hinge forward with a flat back. Keep the fold small."),
    supported: A("Sit on a folded blanket on the floor, keep the torso more upright, and place a bolster under the torso."),
  },
  padmasana: {
    chair: A("Skip Lotus. Sit on a chair with feet flat and hands on the thighs; that is enough.", true),
    supported: A("Skip Lotus. Use Easy Pose (Sukhasana) on a cushion, or Half Lotus only with support.", true),
  },
  vajrasana: {
    chair: A("Sit on a chair with feet flat and the spine tall. Breathe slowly."),
    supported: A("Place a cushion or rolled blanket between the heels and hips, and a blanket under the knees and shins."),
  },
  gomukhasana: {
    chair: A("Sit on a chair. Hold a strap overhead with one hand and let the other reach behind the back, or skip the arms."),
    supported: A("Hold a strap between the hands. Sit on a block and cross only the ankles."),
  },
  "pincha-mayurasana": {
    chair: A("Skip Forearm Stand. Sit on a chair and reach the arms overhead to lengthen the spine.", true),
    supported: A("Skip Forearm Stand. Practise a forearm plank, or a wall-supported version with a teacher or spotter.", true),
  },
  mayurasana: {
    chair: A("Skip Peacock. Sit on a chair with hands on the knees and breathe slowly.", true),
    supported: A("Skip Peacock. Practise a forearm plank with the knees down instead.", true),
  },
  "padma-mayurasana": {
    chair: A("Skip Lotus Peacock. Sit on a chair and rest the hands on the thighs.", true),
    supported: A("Skip Lotus Peacock. Practise seated breathing on a chair or cushion.", true),
  },
  bhujapidasana: {
    chair: A("Skip Shoulder-Pressing Pose. Sit on a chair and gently press the hands into the seat without lifting.", true),
    supported: A("Skip Shoulder-Pressing Pose. Practise lifting one foot at a time with hands on blocks.", true),
  },
  parsvottanasana: {
    chair: A("Sit sideways on a chair and hinge forward over the front thigh with a long spine and hands on the seat or knee."),
    supported: A("Use blocks under the hands, shorten the stance, or bend the back knee a little."),
  },
  "utthita-hasta-padangusthasana": {
    chair: A("Sit tall on a chair and lift one leg, holding the knee or the back of the thigh. Keep the spine tall."),
    supported: A("Hold the knee in front of the chest or use a strap around the foot, and stand near a wall."),
  },
  "ubhaya-padangusthasana": {
    chair: A("Sit on a chair, lean back a little, and lift the legs one at a time holding behind the thighs."),
    supported: A("Hold behind the thighs instead of the toes, bend the knees, and lean back only a little."),
  },
  virasana: {
    chair: A("Sit on a chair with feet flat and knees apart. That is the safe seated alternative."),
    supported: A("Sit on a folded blanket or a block on the floor with feet and knees slightly apart."),
  },
  "supta-virasana": {
    chair: A("Skip Reclining Hero. Sit tall on a chair and breathe slowly.", true),
    supported: A("Skip Reclining Hero. Stay upright in Hero Pose or sit on a chair. Do not recline on bolsters if the knees complain.", true),
  },
  bharadvajasana: {
    chair: A("Sit sideways on a chair and turn gently toward the chair back. Keep the twist small."),
    supported: A("Sit on a folded blanket, keep the twist small, and place one hand behind the hip."),
  },
  "akarna-dhanurasana": {
    chair: A("Sit tall on a chair and reach one arm overhead, holding a strap or the chair back, without lifting the leg."),
    supported: A("Hold the shin or use a strap instead of the foot, and keep the lifted foot at chest height."),
  },
  koundinyasana: {
    chair: A("Skip Koundinya's Pose. Sit sideways on a chair and do a gentle seated twist.", true),
    supported: A("Skip Koundinya's Pose. Keep the back knee on the floor in a low lunge, or practise the twist seated on a chair.", true),
  },
  astavakrasana: {
    chair: A("Skip Eight-Angle Pose. Sit on a chair and breathe slowly.", true),
    supported: A("Skip Eight-Angle. Practise a seated twist on a chair instead.", true),
  },
  kukkutasana: {
    chair: A("Skip Rooster Pose. Sit on a chair with hands on the thighs.", true),
    supported: A("Skip Rooster. Practise seated breathing on a chair or cushion.", true),
  },
  lolasana: {
    chair: A("Skip Pendant Pose. Sit on a chair, press the hands into the seat, and gently lengthen the spine. Or just breathe.", true),
    supported: A("Place blocks under the hands and practise lifting one foot at a time from hands and knees."),
  },
  tolasana: {
    chair: A("Skip Scale Pose. Sit on a chair with hands on the seat and press down gently to lengthen the spine.", true),
    supported: A("Use blocks under the hands and practise from Easy Seated Pose instead of Lotus."),
  },
  garbhasana: {
    chair: A("Skip Fetus Pose. Sit on a chair and hug a cushion to the chest as you breathe.", true),
    supported: A("Skip Fetus Pose. Practise with the feet on the floor and hug the knees, or hold a wall for support.", true),
  },
  yoganidrasana: {
    chair: A("Skip Yogic Sleep Pose. Sit on a chair, or lie down and hug both knees to the chest.", true),
    supported: A("Skip Yogic Sleep Pose. Practise the supine knee hug or Happy Baby instead. Do not force the feet behind the shoulders.", true),
  },
  makarasana: {
    chair: A("Sit on a chair, lean forward, and rest the forearms on the thighs with the head easy."),
    supported: A("Place a folded blanket under the chest, turn the head to one side, and switch sides."),
  },
  "ardha-salabhasana": {
    chair: A("Sit tall on a chair and draw one shoulder blade back, opening the chest without lifting the leg."),
    supported: A("Rest the forehead on a blanket and lift the leg only a little."),
  },
  hanumanasana: {
    chair: A("Sit on a chair and do a gentle seated hamstring stretch with one leg forward, heel down."),
    supported: A("Support the hips with blocks or a bolster, and practise a low lunge and half split first."),
  },
  kurmasana: {
    chair: A("Sit on a chair, hinge forward with a flat back, and rest the hands on the thighs."),
    supported: A("Keep the knees bent and rest the forehead on a block, placing the arms beside the legs instead of under them."),
  },
  "parivrtta-janu-sirsasana": {
    chair: A("Sit sideways on a chair. Turn toward the chair back with a small twist and hands at the chest."),
    supported: A("Use a strap around the foot, keep the elbow bent, and keep the torso more upright."),
  },
  vasisthasana: {
    chair: A("Stand behind a chair, hold the backrest, and shift weight onto one hand while lifting the other arm a little. Or skip."),
    supported: A("Keep the bottom knee on the floor, and do the side plank on the forearm or against a wall."),
  },
  pasasana: {
    chair: A("Sit sideways on a chair and do a gentle seated twist with hands at the chest. Leave out the full bind."),
    supported: A("Keep the heels on a folded blanket and practise the twist seated with one knee up; skip the full bind."),
  },  // ---------- Added from the Wikipedia List of asanas ----------
  "adho-mukha-vrksasana": {
    chair: A("Skip Handstand. Sit tall on a chair and reach both arms overhead to lengthen the spine.", true),
    supported: A("Skip Handstand. Practise Downward-Facing Dog with hands on a chair seat, or learn a wall-supported handstand only with a qualified teacher.", true),
  },
  anantasana: {
    chair: A("Sit sideways on a chair, hold the seat with one hand, and lift the top leg gently with a bent knee."),
    supported: A("Lie on your side with the head on a folded blanket and loop a strap around the top foot instead of holding the toe."),
  },
  "ashtanga-namaskara": {
    chair: A("Place the hands on the seat of a sturdy chair, knees on a cushion in front of it, and lower the chest and chin gently toward the seat."),
    supported: A("Practise on a mat with a folded blanket under the knees and chest, and keep the hips low."),
  },
  bakasana: {
    chair: A("Skip Crane. Sit on a chair, lean forward, and lift one foot at a time with hands on the knees.", true),
    supported: A("Skip Crane. Practise a plank with hands on a chair seat, or lift one foot at a time in a supported squat holding a wall.", true),
  },
  bhairavasana: {
    chair: A("Skip Bhairavasana. Sit on a chair and do a gentle seated side stretch or twist.", true),
    supported: A("Skip Bhairavasana. Practise Belly Twist with a pillow between the knees, or Reclining Bound Angle Pose with bolsters.", true),
  },
  bhekasana: {
    chair: A("Skip Reclining Frog. Sit on a chair and gently lift the chest while opening the front of the hips.", true),
    supported: A("Lie on your front with a folded blanket under the hips and chest, and keep the hands on the floor instead of pressing the feet."),
  },
  durvasasana: {
    chair: A("Skip Durvasasana. Sit on a chair and do a gentle seated forward fold or twist.", true),
    supported: A("Skip Durvasasana. Learn the shape only with a qualified teacher; practise a seated forward fold or a supine leg lift with a strap.", true),
  },
  gorakshasana: {
    chair: A("Sit tall on a chair with feet flat and hands on the knees, or sit cross-legged on a cushion."),
    supported: A("Sit cross-legged on a folded blanket or cushion, with blocks under the knees for support."),
  },
  "jathara-parivartanasana": {
    chair: A("Sit tall on a chair and do a gentle seated twist with hands on the ribs, or sit sideways and turn toward the chair back."),
    supported: A("Lie on your back with a bolster or pillow between the knees and let the knees fall only partway to one side."),
  },
  kapotasana: {
    chair: A("Skip Pigeon Pose. Sit tall on a chair and lift the chest with hands on the lower back.", true),
    supported: A("Skip the full Pigeon Pose. Practise a supported bridge with a block, or a low lunge with hands on blocks and a gentle chest lift.", true),
  },
  karnapidasana: {
    chair: A("Skip Ear-Pressing Pose. Sit on a chair and fold forward with hands on the thighs.", true),
    supported: A("Skip the full shape. Lie on your back with hips on a folded blanket and legs bent over a chair seat, or rest in Legs-Up-the-Wall.", true),
  },
  kraunchasana: {
    chair: A("Sit on a chair, extend one leg forward with the heel down, and hold a strap around the foot."),
    supported: A("Sit on a cushion with a strap around the lifted foot, or keep the lifted knee bent and hold the thigh."),
  },
  mandukasana: {
    chair: A("Sit on a chair with knees wide and feet together, and rest the hands on the thighs while lifting the chest."),
    supported: A("Kneel on a folded blanket with a block under the hips and keep the hands on the thighs instead of behind the head."),
  },
  marichyasana: {
    chair: A("Sit sideways on a chair and do a gentle seated twist with hands at the chest, one foot resting on the edge of the seat."),
    supported: A("Sit on a cushion with the straight leg slightly bent, and hold a strap around the foot instead of clasping the hands."),
  },
  muktasana: {
    chair: A("Sit tall on a chair with feet flat and hands on the knees, or sit cross-legged with cushions under the hips."),
    supported: A("Sit cross-legged on a folded blanket or cushion with blocks under the knees for support."),
  },
  parighasana: {
    chair: A("Sit sideways on a chair with one leg stretched out to the side and reach the top arm overhead in a gentle side bend."),
    supported: A("Kneel with the outstretched foot on a folded blanket or braced against a wall."),
  },
  samakonasana: {
    chair: A("Skip Side Splits. Sit on a chair with feet wide and hands on the thighs, and breathe slowly.", true),
    supported: A("Skip Side Splits. Practise a wide-leg seated fold with blocks and a bolster, or sit on a cushion with a strap around the feet.", true),
  },
  siddhasana: {
    chair: A("Sit tall on a chair with feet flat and hands on the knees; that is enough."),
    supported: A("Sit cross-legged on a folded blanket or cushion with blocks under the knees."),
  },
  simhasana: {
    chair: A("Sit on a chair, rest the hands on the knees, and practise Lion breath gently: open the mouth, stretch the tongue out, and exhale."),
    supported: A("Kneel on a folded blanket or sit in a chair with hands on the seat, and practise the breath gently."),
  },
  "supta-padangusthasana": {
    chair: A("Sit on a chair, extend one leg forward, and hold a strap around the foot with the knee soft."),
    supported: A("Lie on your back with a strap around the lifted foot and the head on a folded blanket, or rest the whole leg on a chair seat."),
  },
  svastikasana: {
    chair: A("Sit tall on a chair with feet flat and hands on the knees."),
    supported: A("Sit cross-legged on a folded blanket or cushion with blocks under the knees."),
  },
  tittibhasana: {
    chair: A("Skip Firefly Pose. Sit on a chair and lift one knee at a time with hands on the thighs.", true),
    supported: A("Skip Firefly. Practise a wide-legged forward fold with hands on blocks, or a supported squat holding a wall or chair.", true),
  },
  trivikramasana: {
    chair: A("Skip Standing Splits. Sit on a chair and lift one leg forward with the knee bent.", true),
    supported: A("Skip Standing Splits. Practise a standing forward fold with hands on a chair or blocks, or a supported standing leg lift with a wall.", true),
  },
  "viparita-dandasana": {
    chair: A("Skip Inverted Staff. Sit tall on a chair and lift the chest gently, or lie on your back and hug the knees.", true),
    supported: A("Skip the full shape. Practise a supported bridge with a block between the shoulder blades, or a gentle Camel Pose with a blanket under the knees.", true),
  },
  "viparita-virabhadrasana": {
    chair: A("Sit sideways on a chair, one foot on the seat edge, and reach the top arm up and back in a gentle side bend."),
    supported: A("Practise in a low lunge with the back knee on a blanket and hands braced on blocks or a wall."),
  },
  vrischikasana: {
    chair: A("Skip Scorpion Pose. Sit tall on a chair and lift the chest with hands on the lower back.", true),
    supported: A("Skip Scorpion Pose. Practise a forearm plank with hands on a chair or against a wall, and learn the full shape only with a qualified teacher.", true),
  },
  "pose-of-selkhet": {
    chair: A("Sit tall on a chair with feet flat and lift both forearms with palms up. Keep the shoulders soft."),
    supported: A("Stand with the back near a wall for balance feedback, or rest the hands on a wall at chest height."),
  },
  "pose-of-ka": {
    chair: A("Sit tall on a chair and open the arms wide with elbows softly bent and palms open. Keep the head level."),
    supported: A("Stand near a wall, or rest the hands on the front of a chair back while opening the chest gently."),
  },
  "pose-of-ausar": {
    chair: A("Sit sideways on a chair with feet flat and stack both hands on the chest. Turn gently toward the chair back and return."),
    supported: A("Stand near a wall or keep one hand on a chair back for balance, and shorten the turn."),
  },
  "geb-pose": {
    chair: A("Sit on a chair and twist gently toward one side with hands on the thighs or chair back. Switch sides."),
    supported: A("Sit on a folded blanket or block and hold the knee or use a strap; keep the twist small."),
  },
  "maat-pose": {
    chair: A("Sit tall on a chair and open both arms wide like wings. Turn gently to one side, then the other."),
    supported: A("Sit on a folded blanket or near a wall and extend the arms only to a comfortable height."),
  },
  "pose-of-immortality": {
    chair: A("Sit sideways on a chair and turn the chest gently with palms at the heart. Keep one hand on the chair back for support."),
    supported: A("Pad the back knee with a folded blanket and hold a wall or chair for balance; keep the palms at the heart and skip any elbow bind."),
  },
  "pose-of-anpu": {
    chair: A("Sit tall on a chair with one hand on the chest and the other arm lifted gently overhead."),
    supported: A("Kneel on a folded blanket near a wall or sit on a chair; lift the arm only as high as is easy."),
  },
  "nefertem-lotus": {
    chair: A("Sit tall on a chair with feet flat and hands resting on the thighs or knees."),
    supported: A("Sit cross-legged on a folded blanket with cushions under the knees, or use a firm chair."),
  },
};

export function viewCoverage(
  poseIds: string[],
  view: PracticeViewId,
): { available: number; total: number; skipped: number } {
  const total = poseIds.length;
  if (view === "standard") return { available: total, total, skipped: 0 };
  let available = 0;
  let skipped = 0;
  for (const id of poseIds) {
    const opt = POSE_ACCESS[id]?.[view];
    if (!opt) continue;
    if (opt.skip) skipped++;
    else available++;
  }
  return { available, total, skipped };
}

export function viewLabel(view: PracticeViewId): string {
  return PRACTICE_VIEWS.find((v) => v.id === view)?.label ?? "Standard";
}
