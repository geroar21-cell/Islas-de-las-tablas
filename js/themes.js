/* Cada tabla tiene su propio objeto, que agrupa tantas unidades como el número de la tabla.
   Así, n × k se dibuja como k objetos con n unidades cada uno (k veces n).
   - icon: dibujo del grupo
   - unit: emoji de cada unidad, o dot: color de un punto, o dots: lista de colores
   - color: color de la isla */
window.THEMES = {
  1:  { icon: '🌴', name: 'palmera',   label: '1 coco',        unit: '🥥', color: '#7cc576' },
  2:  { icon: '🩴', name: 'chanclas',  label: '2 chanclas',    unit: '🩴', color: '#5bc0eb' },
  3:  { icon: '🔱', name: 'tridente',  label: '3 puntas',      dot: '#f4b400',  color: '#f4b400' },
  4:  { icon: '🚗', name: 'coche',     label: '4 ruedas',      dot: '#3d4451',  color: '#ff7f50' },
  5:  { icon: '🖐️', name: 'mano',      label: '5 dedos',       dot: '#f2a65a',  color: '#f2a65a' },
  6:  { icon: '🐜', name: 'hormiga',   label: '6 patas',       dot: '#8d5524',  color: '#c08457' },
  7:  { icon: '🌈', name: 'arcoíris',  label: '7 colores',
        dots: ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#3949ab', '#8e24aa'], color: '#9b6bd3' },
  8:  { icon: '🐙', name: 'pulpo',     label: '8 brazos',      dot: '#d65db1',  color: '#d65db1' },
  9:  { icon: '🧺', name: 'cesta',     label: '9 mangos',      unit: '🥭', color: '#ffb347' },
  10: { icon: '🦀', name: 'cangrejo',  label: '10 patas',      dot: '#e4572e',  color: '#e4572e' },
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
