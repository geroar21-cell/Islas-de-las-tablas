/* Cada tabla tiene su propio objeto (dibujado en js/art.js) con tantas partes
   contables como el número de la tabla. n × k se dibuja como k objetos. */
window.THEMES = {
  1:  { name: 'coco',     label: '1 coco',     color: '#a0673a' },
  2:  { name: 'cerezas',  label: '2 cerezas',  color: '#e23a52' },
  3:  { name: 'trébol',   label: '3 hojas',    color: '#43a047' },
  4:  { name: 'coche',    label: '4 ruedas',   color: '#ff7043' },
  5:  { name: 'mano',     label: '5 dedos',    color: '#e0955f' },
  6:  { name: 'hormiga',  label: '6 patas',    color: '#8d5524' },
  7:  { name: 'arcoíris', label: '7 colores',  color: '#5c6bc0' },
  8:  { name: 'pulpo',    label: '8 brazos',   color: '#d65db1' },
  9:  { name: 'uvas',     label: '9 uvas',     color: '#7b3fa0' },
  10: { name: 'bolos',    label: '10 bolos',   color: '#e53935' },
};

/* Avatares para los perfiles */
window.AVATARS = ['🐬', '🦊', '🐼', '🐸', '🦁', '🐨', '🐯', '🦄', '🐧', '🐝', '🦉', '🐳', '🐵', '🦒', '🐞', '🐰'];

/* Umbrales de tiempo (segundos para 10 operaciones) para conseguir estrellas.
   Solo se consiguen estrellas con 10/10. [3 estrellas, 2 estrellas]; si no, 1 estrella. */
window.STAR_TIMES = {
  1: [60, 100],
  2: [40, 70],
  3: [35, 60],
};

window.DEFAULT_FINAL_TIME = 90;
