/* Cada tabla tiene su propio objeto con tantas partes contables como el número de la tabla.
   color: color de la regleta Cuisenaire (1 blanco, 2 rojo, 3 verde claro, 4 rosa, 5 amarillo,
   6 verde oscuro, 7 negro, 8 marrón, 9 azul, 10 naranja).
   ink: versión legible para textos sobre fondo claro. on: color del texto sobre el color de la regleta. */
window.THEMES = {
  1:  { name: 'coco',     label: '1 coco',     color: '#f4f1e8', ink: '#8a7f68', on: '#3b3428' },
  2:  { name: 'bici',     label: '2 ruedas',   color: '#e53935', ink: '#e53935', on: '#fff' },
  3:  { name: 'trébol',   label: '3 hojas',    color: '#8bc34a', ink: '#5b8f22', on: '#fff' },
  4:  { name: 'coche',    label: '4 ruedas',   color: '#ec5f9c', ink: '#d2387f', on: '#fff' },
  5:  { name: 'estrella de mar', label: '5 brazos',    color: '#fdd835', ink: '#b89400', on: '#3b3428' },
  6:  { name: 'guisantes', label: '6 guisantes',    color: '#1e7d3c', ink: '#1e7d3c', on: '#fff' },
  7:  { name: 'mariquita', label: '7 puntos',  color: '#26282b', ink: '#26282b', on: '#fff' },
  8:  { name: 'chocolate', label: '8 onzas',   color: '#8b5a2b', ink: '#8b5a2b', on: '#fff' },
  9:  { name: 'arándanos', label: '9 arándanos',   color: '#1e63d6', ink: '#1e63d6', on: '#fff' },
  10: { name: 'monedas',  label: '10 monedas',   color: '#f57c00', ink: '#e06f00', on: '#fff' },
};

/* Avatares para los perfiles */
// Personajes: los 8 primeros están disponibles desde el principio; el resto sale en los cofres.
window.AVATARS = ['🐬','🦊','🐼','🐸','🦁','🐨','🐧','🐰',
  '🐯','🦄','🐝','🦉','🐳','🐵','🦒','🐞',
  '🐱','🐶','🐹','🐻','🐻‍❄️','🐷','🐮','🦓','🐘','🦛','🦘','🦥','🦦','🦔','🦩','🦚','🐊','🦈','🦙','🦀','🐣','🦖'];
window.STARTER_AVATARS = 8;
/* Avatares de personaje (figuras con carácter, dibujadas aparte): se ganan en los cofres.
   Cada uno tiene un emoji equivalente para donde solo cabe texto (por ejemplo, el informe exportado). */
window.AVATARS.push('av_crab', 'av_toucan', 'av_iguana', 'av_owl', 'av_wolf', 'av_bear', 'av_eagle', 'av_deer', 'av_seahorse', 'av_gorilla', 'av_crane', 'av_octopus', 'av_seal', 'av_monkey', 'av_puffer', 'av_hedgehog', 'av_flamingo', 'av_hippo', 'av_bat', 'av_goat', 'av_sloth', 'av_axolotl', 'av_chameleon', 'av_peacock', 'av_redpanda', 'av_macaw', 'av_tiger', 'av_otter', 'av_jellyfish', 'av_ladybug', 'av_hummingbird', 'av_dolphin', 'av_arcticfox', 'av_elephant', 'av_capybara', 'av_giraffe', 'av_penguin', 'av_elephant2');
window.AVATAR_EMOJI = { av_crab: '🦀', av_toucan: '🐦', av_iguana: '🦎', av_owl: '🦉', av_wolf: '🐺', av_bear: '🐻', av_eagle: '🦅', av_deer: '🦌', av_seahorse: '🐴', av_gorilla: '🦍', av_crane: '🐦', av_octopus: '🐙', av_seal: '🦭', av_monkey: '🐒', av_puffer: '🐡', av_hedgehog: '🦔', av_flamingo: '🦩', av_hippo: '🦛', av_bat: '🦇', av_goat: '🐐', av_sloth: '🦥', av_axolotl: '🦎', av_chameleon: '🦎', av_peacock: '🦚', av_redpanda: '🐼', av_macaw: '🦜', av_tiger: '🐯', av_otter: '🦦', av_jellyfish: '🪼', av_ladybug: '🐞', av_hummingbird: '🐦', av_dolphin: '🐬', av_arcticfox: '🦊', av_elephant: '🐘', av_capybara: '🦫', av_giraffe: '🦒', av_penguin: '🐧', av_elephant2: '🐘' };

/* Umbrales de tiempo (segundos para 10 operaciones) para conseguir estrellas.
   Solo se consiguen estrellas con 10/10. [3 estrellas, 2 estrellas]; si no, 1 estrella. */
window.STAR_TIMES = {
  1: [60, 100],
  2: [40, 70],
  3: [35, 60],
};

window.DEFAULT_FINAL_TIME = 90;
