/**
 * Chứng chỉ words with nothing to teach: a learner preparing for an exam met them at school years
 * ago ("hungry", "kitchen", "bottle"). They stay readable by id, so what was learned is not lost,
 * but are not dealt, reviewed, played or collected. A word that looks easy yet is used wrongly in
 * essays ("affect", "despite", "hardly", "lack") does not belong here.
 */
const WORDS = `
quickly boring hungry honest wrong forget simple ready clean guess welcome safe heavy cheap lucky
kitchen bottle quality limit nervous kindness annoying prefer enjoy arrive voice piece poor heart surprise worry catch
alone wide fear deep huge message easily weight shape expensive perfect pocket cousin improve accept choice prepare
discuss compare respect challenge popular skill natural goal protect stress common complete final fail serious modern
promise normal basic useful famous invite correct trust fair mistake solve excellent crowd traffic comfortable travel
wish chance save single leader simply exactly clearly item style successful completely borrow noisy forest
force knowledge relationship similar average population environment comment century private opinion success
solution education nature energy positive memory project total personal foreign conversation collect absolutely
regular physical transport peace connect powerful freedom destroy temperature remind interview document wallet
neighbour village opposite society technology culture character review target career contact background article
partner device sign umbrella schedule audience tradition traditional national image original data expert global
pillow blanket shoulder surface vehicle experiment introduction
habit polite tidy hobby festival souvenir talent description childhood digital update salary
advise nearby abroad curious emotion volunteer routine symbol summary emergency profile landscape
protein journalist drama champion
`;

export const CERT_TOO_EASY: ReadonlySet<string> = new Set(WORDS.trim().split(/\s+/));
