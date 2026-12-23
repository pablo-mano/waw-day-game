// Records the lines of the characters into public/voices, one mp3 for each line: Polish with ElevenLabs, English with OpenAI. The list is public/voices/index.json.
// OpenAI switches its speech models off on 2027-01-06: after that English needs another service in speak().
// Only lines without a recording are made, so it can be run again after a change of the text; recordings of lines that are gone are deleted.
// Needs ffmpeg and the keys in ELEVENLABS_API_KEY and OPENAI_API_KEY. It costs money: --dry shows what is missing and makes nothing.
//   node tools/make_voices.mjs --dry
//   node tools/make_voices.mjs                       all that is missing
//   node tools/make_voices.mjs --first               one line for each character, to hear the voices
//   node tools/make_voices.mjs "Dziadek Felek" ...   only these characters, by their Polish names
//   add --pl or --en for one language
//   node tools/make_voices.mjs --list                every line with the name of its file, as JSON
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { key } from '../public/voices/key.js';
import * as S from '../public/story.js';
import * as C from '../public/challenges/text.js';
import { STORIES } from '../public/clocks.js';

const OUT = new URL('../public/voices/', import.meta.url).pathname, MODEL = 'eleven_v4', run = promisify(execFile);
// who speaks how: the voice of the ElevenLabs library for Polish, its name after the line; for English a voice of OpenAI and what it is told about the character
const CAST = {
  Narrator: ['zdwAPb4WozCI524QfkGq', 'fable', 'the narrator of a warm, slightly humorous story: calm, clear, unhurried'], // Kamil, a calm storyteller
  'Dziadek Felek': ['xsSg7GkDPDhaGZpbKOLn', 'cedar', 'a warm grandfather in his seventies, an old clockmaker: low, slightly gravelly, unhurried, a little self-mocking'], // Tomasz Z, chosen by the author
  'Babcia Marysia': ['gHGjEjdr2LBds0XHTsvg', 'marin', 'a loving grandmother in her seventies: soft, mature, unhurried, with a gently teasing smile'], // Wanda, chosen by the author
  'Pani Halina': ['H3IcxEgdFxIEJAqMc0Bc', 'coral', 'a flower seller in her sixties: warm, chatty, a little amused'], // Joanna
  'Pan Kazimierz': ['gFl0NeqphJUaoBLtWrqM', 'fable', 'an elderly barrel organ player: dreamy, polite, playful'], // Piotr, neutral and mature bard
  'Kapitan Bronka': ['lqJpYZ185uAhVny7fXot', 'sage', 'a river boat captain in her fifties: deep, husky, dry humour, gruff but kind'], // Pola, deep and slightly husky
  'Pan Zygmunt': ['4sTkAZ73VySRfc1SEE97', 'onyx', 'an old tram driver: gravelly, tired, calm and laconic'], // Warsaw Raw, gravelly and weary
  'Paweł Manowiecki': ['OQ6Jou0A0zdrPfupfXh4', 'ash', 'a friendly solution engineer in his forties: relaxed, clear, enthusiastic without selling'], // Paweł, calm and friendly
  'Pani Zosia': ['3U1eLgixPqHuRDH10Wyb', 'shimmer', 'a busy pierogi cook in her sixties: brisk, bossy, warm-hearted'], // Julia, warm and enthusiastic
  'Pan Stefan': ['XoHJ8hwSLOtb2sXYdAzv', 'ballad', 'an old postcard seller: wistful, slow, sly humour'], // Admundo, pleasant and soothing
  'Szklarz Antek': ['UyFadBnyFXZgi8adZMJL', 'echo', 'a frightened glazier: hushed, almost whispering, conspiratorial'], // Zibi Mach, breathy
  'Złota Kaczka': ['d26eMDXtCFizSzBVHFFS', 'nova', 'an enchanted princess who is now a duck: haughty, elegant, theatrical'], // Lena, velvety and elegant
  'Stary żołnierz': ['JxVKcxm9wtnCYEs8V00p', 'onyx', 'a poor old soldier: weary, humble, deeply kind'], // Bruno Siak, low and serious
  'Pani Krystyna': ['ITNQJp1lNjWbRXyrydj4', 'coral', 'a market trader in her sixties: loud, impatient, good-natured'], // Melania
  'Pan Walenty': ['zltPeTJnYU8b7T33Ln6r', 'fable', 'a hard-of-hearing old man: speaks a bit too loudly, cheerful and confused'], // Ian, warm and dynamic
  'Kurier Bartek': ['853X4BjOscPIWJYTmuYo', 'verse', 'a cocky young bicycle courier: fast, teasing, full of energy'], // Matt, young
  'Pani Bożena, przewodniczka': ['N0GCuK2B0qwWozQNTS8F', 'alloy', 'a tour guide in her fifties: organised, exasperated, tired of counting people'], // Magdalena
  'Pani Aniela': ['2IG19NvuEAFSWMSkq7wB', 'shimmer', 'a cake shop owner in her sixties: indignant and dramatic, as in a crime story'], // Kasia, warm
  'Pani Klara': ['W0sqKm1Sfw1EzlCH14FQ', 'sage', 'a retired piano teacher in her seventies: strict, precise, dry humour'], // Beata
  'Pani Lodzia': ['74Aolxyv6bUq7ZAIooY5', 'nova', 'a kompot seller in her sixties: hearty, cheerful, folksy'], // IwonaK
  'Pani Jadwiga, sopran': ['fEfGdiGJK4l3imI70mtC', 'marin', 'an opera soprano: grand, theatrical, easily offended'], // Magdalena, another one
  'Pan Ignacy': ['JMsgXjKZOUECnEJR03AS', 'cedar', 'a retired metro driver: proud, orderly, a little embarrassed'], // Robert, deep and warm
  'Pan Heniek, wędkarz': ['W3ryZpL8gFeUBUllKisa', 'ash', 'an old angler: very quiet, slow, so as not to scare the fish'], // Maciej, moody and deep
  'Kuba, student': ['DTZOFDiEo6RpVklQfFpj', 'verse', 'a broke student: casual, a little guilty'], // Bartlomiej, young
  'Pani Wanda, emerytowana sędzia': ['F9eb9uZYeJuHuO7Uvs1R', 'alloy', 'a retired judge: stern, precise, authoritative'], // Arleta
  'Pan Rysiek, listonosz': ['UAHE18HMnzbWhHsIvfQ6', 'echo', 'a postman in a hurry: chatty and slightly out of breath'], // Paptak, a cordial neighbour
  'Pan Mietek, saksofonista': ['fm56ETThd0xxRkmPJBxH', 'ballad', 'a jazz saxophonist: laid-back, smoky, melancholic'], // Dorian, calm
  'Iga, influencerka': ['hq1SDzCP9HutY7Ea9PAW', 'coral', 'an influencer in her twenties: bright, trendy, a little bored'], // Kinga, young and energetic
};
const NARRATOR = 'Narrator', GRAN = C.SOUP.gran[1], FELEK = 'Dziadek Felek', MARYSIA = 'Babcia Marysia', cast = who => CAST[who === GRAN ? MARYSIA : who], voice = (who, l) => cast(who)?.[l ? 0 : 1]; // l: 0 English, 1 Polish

// every line as it is shown: { l, who, name, text, parts }, who: the Polish name, name: the one on the screen, parts: who says which piece of it, if it is not one person
function lines() {
  const out = [], isText = x => Array.isArray(x) && x.length === 2 && typeof x[0] === 'string', flat = o => isText(o) ? [o] : Object.values(o).flatMap(flat);
  const add = (w, x, parts) => { w = isText(w) ? w : [w, w]; const re = /\{([^{}|]*)\|([^{}]*)\}/g; for (const l of [0, 1]) if (x[l]) for (const text of new Set([x[l].replace(re, '$1'), x[l].replace(re, '$2')])) out.push({ l, who: w[1], name: w[l], text, parts: parts?.[l] || [[w[1], text]] }); };
  for (const talk of Object.values(S.TALK)) for (const [w, x] of talk) add(w, x);
  for (const x of S.MOORED) add(S.TALK.bronka[0][0], x); for (const x of flat(S.SAIL)) add(S.TALK.bronka[0][0], x); for (const x of flat(S.DRIVE)) add(S.TALK.zygmunt[0][0], x);
  for (const l of [...S.FIRST, S.HOST]) add(...l);
  for (const c of Object.values(C)) for (const [w, x] of [...c.intro || [], ...c.soldier || []]) add(w, x);
  // the narrator: stories of the clocks, ends of the chapters and of the challenges, what is found and the thirteen strokes
  const tale = (x, w = '') => add(w, x, x.map(s => [[NARRATOR, s.replace(/ F\.(?=”$)/, '')]]));
  for (const s of STORIES) tale(s.x); tale(S.CACHE[1]); for (const [k, x] of Object.entries(S.T)) if (/^end\d+[DZ]$/.test(k)) tale(x);
  for (const c of Object.values(C)) for (const k of ['over', 'overLate', 'overCold', 'overKind']) if (c[k]) flat(c[k]).forEach(x => tale(x));
  for (const k of S.DIALS) tale(S.GEARS[k], S.GEARS.who); for (const x of S.STRUCK) add(['The clock', 'Zegar'], x, x.map(s => [[NARRATOR, s.split(' ')[0]]])); // only the number: the next stroke comes after two seconds
  // letters: Felek reads them, and Marysia what she has added; the narrator says where they were found
  for (const [, x] of [S.LETTER, S.NOTE, S.LETTER3, S.RECEIPT, S.SPRING]) add('', x, x.map(letter));
  for (const x of S.PAGES) add(S.SMS.letter[0][0], x.x);
  for (const l of Object.values(S.SMS).flat()) add(...l, l[1][0] === S.RIDDLES[1][0] ? l[1].map(letter) : null); for (const c of Object.values(C)) if (c.sms) add(c.intro[0][0], c.sms);
  const D = C.DONUT; D.names.forEach((w, i) => { for (const x of [D.alibi[i], ...D.cases.map(c => c[i]), D.no[i], D.yes[i]]) add(w, x); });
  const X = C.SOUP, cap = s => s[0].toUpperCase() + s.slice(1); for (const x of [X.hello, X.bye]) add(X.gran, x);
  add(X.gran, X.recall, [X.recall[0].match(/^(.*) (\S+)$/).slice(1).map(x => [GRAN, x]), null]); // OpenAI leaves out the last word when it says this in one go
  for (const it of X.items) for (const v of [0, 1]) for (const s of X.say3) { // as in challenges/soup.js
    const text = [0, 1].map(l => s[l].replace('{a}', it[v][l]).replace('{A}', cap(it[v][l])).replace('{B}', cap(it[1 - v][l])).replace('{b}', it[1 - v][l]));
    add(X.gran, text, text.map(x => x.match(/^(.*?) \(Fel(?:ek|ix) .*?[“„](.*?)”\) (.*)$/)).map(m => m && [[GRAN, m[1]], [FELEK, m[2]], [GRAN, m[3]]]));
  }
  return [...new Map(out.map(l => [key(l.name, l.text), l])).entries()].map(([id, l]) => ({ id, ...l }));
}

// a letter as [who, what they say]
function letter(x, l) {
  const found = x.match(/^([^“„]*)[“„]([^”]{60,})”$/), said = found?.[2] || x, nth = { 1: ['One', 'Jeden'], 2: ['Two', 'Dwa'], 3: ['Three', 'Trzy'], 4: ['Four', 'Cztery'] };
  const [his, hers] = said.split(/\n\nPS (?:from Maria|od Marysi): |(?<=\n\nFeli?[xe]k?)\n\n/), tidy = s => s.replace(/ [FM]\.$/, '').replace(/^(\d)\. /gm, (_, n) => `${nth[n][l]}. `);
  return [...found ? [[NARRATOR, found[1].trim()]] : [], [FELEK, tidy(his)], ...hers ? [[MARYSIA, tidy(hers)]] : []];
}

let spent = 0; // three at a time below: ElevenLabs allows no more on this plan
 const tmp = join(tmpdir(), 'waw-voices'); mkdirSync(tmp, { recursive: true }); // what ElevenLabs sent stays there until it is in public/voices, so nothing is paid for twice
const post = (url, headers, body) => fetch(url, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
async function speak(l, who, text, file) {
  if (existsSync(file)) return;
  for (let i = 0; ; i++) {
    const r = await (l ? post(`https://api.elevenlabs.io/v1/text-to-speech/${voice(who, l)}?output_format=mp3_44100_128`, { 'xi-api-key': process.env.ELEVENLABS_API_KEY }, { text, model_id: MODEL, language_code: 'pl' })
      : post('https://api.openai.com/v1/audio/speech', { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, { model: 'gpt-4o-mini-tts', voice: voice(who, l), input: text, response_format: 'mp3', instructions: `Natural English. Pronounce Polish names the Polish way. You are ${cast(who)[2]}.` }));
    if (r.ok) { spent += +r.headers.get('character-cost') || 0; writeFileSync(file, Buffer.from(await r.arrayBuffer())); return; }
    if (i < 4 && (r.status === 429 || r.status >= 500)) { await new Promise(f => setTimeout(f, 2000 * 2 ** i)); continue; }
    throw new Error(`${who}: ${r.status} ${(await r.text()).slice(0, 300)}`);
  }
}
// parts one after another, equally loud, without the silence at both ends; the phone sounds like a phone, and Felek stands further off in it
async function record(l) {
  const files = l.parts.map((_, i) => join(tmp, `${l.id}-${i}-${voice(l.parts[i][0], l.l)}.mp3`)); for (const [i, [who, text]] of l.parts.entries()) await speak(l.l, who, text, files[i]);
  const cut = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.12,areverse', phone = l.who === GRAN ? ',highpass=f=350,lowpass=f=3300' : '';
  const each = l.parts.map(([who], i) => `[${i}]aresample=44100,${cut},loudnorm=I=${l.who === GRAN && who === FELEK ? -25 : -18}:TP=-2,aresample=44100${phone}${l.who || i === l.parts.length - 1 ? '' : ',apad=pad_dur=0.8'}[p${i}]`).join(';');
  await run('ffmpeg', ['-v', 'error', '-y', ...files.flatMap(f => ['-i', f]), '-filter_complex', `${each};${l.parts.map((_, i) => `[p${i}]`).join('')}concat=n=${files.length}:v=0:a=1`, '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', join(OUT, `${l.id}.mp3`)]); for (const f of files) rmSync(f);
}

const args = process.argv.slice(2); if (args.includes('--list')) { writeFileSync(1, JSON.stringify(lines())); process.exit(); }
const only = args.filter(a => !a.startsWith('--')), all = lines(), has = () => new Set(readdirSync(OUT).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)));
const nobody = [...new Set(all.flatMap(l => l.parts.map(p => p[0])).filter(w => !cast(w)))]; if (nobody.length) throw new Error(`No voice in CAST for: ${nobody.join(', ')}`);
const old = has(), known = new Set(all.map(l => l.id)); let todo = all.filter(l => !old.has(l.id) && (!only.length || only.includes(l.who) || l.who === GRAN && only.includes(MARYSIA)) && !args.includes(l.l ? '--en' : '--pl'));
if (args.includes('--first')) todo = all.filter((l, i) => all.findIndex(m => m.name === l.name && m.l === l.l) === i && todo.includes(l));
console.log(`${all.length} lines, ${old.size} recordings, to make now: ${todo.length}, ${todo.reduce((n, l) => n + l.text.length, 0)} characters`);
if (!args.includes('--dry')) {
  const bad = [], queue = [...todo]; await Promise.all([0, 1, 2].map(async () => { for (let l; bad.length < 3 && (l = queue.shift());) try { await record(l); } catch (e) { bad.push(`${l.who}: ${e.message.trim().split('\n').slice(-2).join(' ').slice(0, 300)}`); } }));
  for (const id of old) if (!known.has(id)) rmSync(join(OUT, `${id}.mp3`));
  writeFileSync(join(OUT, 'index.json'), JSON.stringify([...has()].sort()) + '\n'); console.log(`ElevenLabs credits used: ${spent}`); if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exitCode = 1; }
}
