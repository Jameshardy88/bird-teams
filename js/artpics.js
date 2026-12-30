// Pictures of the 60 artifacts (artifacts.js), drawn from their 3D models by tools/artpics.js. dark: just the shadow, for ones you haven't found.
export const artPic = (id, size = 48, dark = false) => `<img class="art${dark ? ' art-dark' : ''}" src="assets/arts/${id}.webp?v=327" width="${size}" height="${size}" alt="" draggable="false">`;
