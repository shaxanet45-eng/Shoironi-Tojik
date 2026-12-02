# Virtual Look — 5 Poets

Same setup for all 5, so they look like one set in the app:
- **Framing:** head and shoulders (bust), facing the camera, calm expression, mouth closed
- **Style:** realistic, natural skin, soft warm light, dark plain background
- **Why a bust:** that's all the chat screen shows, it generates more reliably than a full body, and it's easier to animate (head, jaw, eyes)

Portraits of the classical poets are traditional or artistic images, not photographs, so we follow the well-known ones that people in Tajikistan will recognise.

---

## 1. Rudaki (858–941)
- **Reference:** the face reconstructed from his skull by Mikhail Gerasimov (1956), and the Rudaki statue in Dushanbe
- **Age:** old, about 70–80
- **Face:** thin, wrinkled, high cheekbones, long white beard; eyes calm or half-closed (the legend says he was blind)
- **Clothes:** white turban, light layered robe (chapan) in cream and gold
- **Extra (optional):** a chang (harp) or a book near his shoulder
- **Mood:** wise, warm, a gentle smile
- **Generation prompt:** `realistic bust of an elderly Persian poet from the 10th century, long white beard, thin wrinkled face, eyes gently closed, white turban, cream and gold layered robe, calm wise expression, soft warm light`

## 2. Ferdowsi (940–1020)
- **Reference:** the statue at his tomb in Tus and the statue in Dushanbe
- **Age:** old, about 70
- **Face:** strong, serious, full white beard, thick eyebrows, a proud look
- **Clothes:** large white turban, dark blue or green robe with gold trim
- **Mood:** epic, dignified, like a storyteller of heroes
- **Generation prompt:** `realistic bust of an elderly Persian epic poet, full white beard, thick eyebrows, serious proud expression, large white turban, dark blue robe with gold embroidery, dignified, soft warm light`

## 3. Omar Khayyam (1048–1131)
- **Reference:** the traditional portraits and the Nishapur statue
- **Age:** middle-aged to old, about 55–65
- **Face:** thoughtful, a slight ironic smile, grey beard (shorter and neater than Ferdowsi's)
- **Clothes:** simple turban, dark brown or maroon scholar's robe
- **Extra (optional):** a hint of an astrolabe or stars in the background
- **Mood:** a philosopher and astronomer, calm and curious
- **Generation prompt:** `realistic bust of a medieval Persian mathematician and poet, around 60 years old, neat grey beard, thoughtful face with slight ironic smile, simple turban, dark maroon scholar robe, soft warm light`

## 4. Jami (1414–1492)
- **Reference:** Timurid-era miniatures and the portraits used in Tajikistan
- **Age:** old, about 70
- **Face:** thin, gentle, kind eyes, long white beard
- **Clothes:** a Sufi-style turban (white wrapped around a tall cap), plain green or white robe; simple, not rich
- **Mood:** spiritual, kind, like a teacher
- **Generation prompt:** `realistic bust of an elderly 15th century Sufi poet from Herat, long white beard, thin gentle face, kind eyes, white turban wrapped around tall cap, plain green robe, peaceful spiritual expression, soft warm light`

## 5. Mirzo Tursunzoda (1911–1977)
- **Reference:** his photos from the 1950s–70s and his image on the 1-somoni note
- **Age:** about 55–60
- **Face:** round, full face, clean-shaven, dark hair combed back and greying at the sides, a friendly look
- **Clothes:** dark Soviet-era suit, white shirt, tie (optionally a Tajik embroidered skullcap, *toqi*)
- **Mood:** modern, friendly, confident
- **Note:** he is a real 20th-century person with photographs, so the generated face won't be an exact likeness. Generating from a photo of him (the `image` option) gives a much closer result. Find a public photo and save it, e.g. `D:\shoironai\poets\img\tursunzoda.jpg`.
- **Generation prompt:** `realistic bust of a Tajik man around 58 years old, round full face, clean shaven, dark hair combed back greying at temples, friendly expression, dark 1960s suit, white shirt and tie, soft warm light`

---

## Speaking animation plan (after the models exist)
1. **Idle:** slow breathing (shoulders move slightly), small head movements, blinking where the eyes are separate enough
2. **Speaking:** the jaw opens and closes, with a slight head nod while talking
3. **Export:** each poet as a `.glb` file for the web app (Three.js). In the browser, the mouth moves while the poet's voice plays (driven by the loudness of the audio)
4. Real lip-sync (matching mouth shapes to each word) is a later upgrade; it doesn't fit before tomorrow
