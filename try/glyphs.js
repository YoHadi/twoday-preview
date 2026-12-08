// TwøDay pin glyphs, on Val's 24 px icon grid with her rounded stroke (style guide p.17), keyed by what a listing is, most specific first.
// Each glyph is [line, solid]: Val's outline plus one solid ink part, the emoji's chunky bit (her filled = active icons, used as the accent).
// Checked at map size for look-alikes: research/pin-glyphs-2026-12-07 (raster.html at 2x, then python check.py r.png). Dots are zero-length segments with round caps.
const GLYPH = {
  // music
  jazz: ['M10.43 6.51C10.96 4.38 10.13 2.73 8.05 2L6.06 2.54M13.05 9.23v.01M12.61 12.21v.01', 'M9.5 6.07 6.89 13.26C5.97 16.94 8.06 19.73 10.87 20.43 13.69 21.13 16.89 19.87 17.71 16.57 18.34 14.05 19.7 12.33 21.44 11.11L14.65 9.42C15.23 11.21 15.14 13.25 14.65 15.19 14.31 16.55 13.08 17.37 11.72 17.04 10.36 16.7 9.66 15.39 9.99 14.03L11.35 6.53z'],
  dj: ['M4.5 14.5V12a7.5 7.5 0 0 1 15 0v2.5', 'M5 13h2a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H5a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 5 13zM19 13h-2a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 19 13z'],
  rock: ['M11.61 12.46 17.4 5.57', 'M10.63 8.5C11.19 9.23 11.16 10.51 10.57 11.84L12.41 13.38C13.23 13.03 14.07 12.95 14.75 13.39 15.5 13.89 14.27 15.21 13.19 15.87 14.03 17.36 13.87 18.79 12.97 19.86 11.43 21.7 8.47 21.18 6.02 19.12 3.57 17.07 2.54 14.25 4.09 12.41 5.11 11.18 6.55 11.34 7.57 11.68 8.14 10.07 10 7.84 10.63 8.5zM7.99 13.98 10.74 16.3 9.97 17.22 7.21 14.9zM18.33 3.21 20.17 4.76 18.78 7.5 16.32 5.45z'],
  folk: ['M8.4 15.6 19 5M13.6 10.4l1.4 1.4', 'M3.2 15.6a5.2 5.2 0 1 0 10.4 0a5.2 5.2 0 1 0-10.4 0M4.9 15.6a3.5 3.5 0 1 1 7 0a3.5 3.5 0 1 1-7 0M7.5 15.9l1.2-1.2 1.2 1.2-1.2 1.2zM18.6 3.6l1.4-1.4 1.8 1.8-1.4 1.4z'],
  piano: ['M3.5 11.5h17V15h-17zM6 15v5.5M18 15v5.5M12.5 15v3.5M11 18.5h3M3.5 13.2H2', 'M5 10.6 18.6 3.6c.7-.3 1.4.1 1.4.8v6.2z'],
  hiphop: ['M5 8h14a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 19 20H5a2.5 2.5 0 0 1-2.5-2.5v-7A2.5 2.5 0 0 1 5 8zM7.5 8V5h9v3', 'M5 14a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M6.8 14a.8.8 0 1 0 1.6 0a.8.8 0 1 0-1.6 0M13.8 14a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M15.6 14a.8.8 0 1 0 1.6 0a.8.8 0 1 0-1.6 0'],
  mic: ['M12.6 11.4 4.8 19.6', 'M11.6 8.6a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0-7.6 0'],
  country: ['M7.6 13.4c-.3-3.6.2-6.6 2-8.1.9.6 1.6.8 2.4.8s1.5-.2 2.4-.8c1.8 1.5 2.3 4.5 2 8.1', 'M2.5 11.6c1 2.8 4.4 4.9 9.5 4.9s8.5-2.1 9.5-4.9c-1.8 1.2-5 2-9.5 2s-7.7-.8-9.5-2z'],
  latin: ['M11.26 12.89 6.9 19.12M18.6 3.4l1.3-1.3M20.2 7.6l1.8-.3M15.1 2.6l.3-1.6', 'M11.11 7.17A3.4 4.4 35 1 0 16.68 11.07A3.4 4.4 35 1 0 11.11 7.17M11.08 8.62 15.34 11.6 14.65 12.58 10.39 9.6zM5.68 18.76A1.2 1.2 35 1 0 7.65 20.13A1.2 1.2 35 1 0 5.68 18.76'],
  dance: ['M13.4 6.6 12.2 11M13.2 7.6l3.3-1.6 1.6-3M13 7.8 8.5 9.8M11 18.2l-.8 2.8M13.6 18.2l1.6 2.8', 'M12 4.2a2 2 0 1 0 4 0a2 2 0 1 0-4 0M11 10.4h2.6c1.4 2.2 3.6 4.5 6.2 6.4-2.6 1.3-6.4 1.8-9.6 1.4-2-.3-3.6-.9-4.8-1.8 2.8-1.4 4.8-3.4 5.6-6z'],
  // sports
  soccer: ['M12 3.25a8.75 8.75 0 1 0 0 17.5a8.75 8.75 0 1 0 0-17.5M12 8.9V5.9M14.95 11.04l2.85-.93M13.82 14.51l1.77 2.43M10.18 14.51l-1.77 2.43M9.05 11.04 6.2 10.11', 'M12 8.9 14.95 11.04 13.82 14.51 10.18 14.51 9.05 11.04zM12 5.9 8.87 4.97 9.28 3.11 14.72 3.11 15.13 4.97zM17.8 10.11 17.72 6.85 19.62 6.67 21.3 11.84 19.66 12.8zM15.59 16.94 18.67 15.85 19.43 17.6 15.03 20.79 13.6 19.53zM8.41 16.94 10.4 19.53 8.97 20.79 4.57 17.6 5.33 15.85zM6.2 10.11 4.34 12.8 2.7 11.84 4.38 6.67 6.28 6.85z'],
  football: ['', 'M4.6 19.4C4 12.3 12.3 4 19.4 4.6 20 11.7 11.7 20 4.6 19.4zM13.63 12.64l-.99.99-2.27-2.27.99-.99zM15.53 10.74l-.99.99-2.27-2.27.99-.99zM11.73 14.54l-.99.99-2.27-2.27.99-.99z'],
  basketball: ['M19.5 3v18M10.5 10.5h9M11 10.5l1.5 6.5h4l1.5-6.5M13.4 10.5l.5 6.5M16.1 10.5l-.5 6.5M11.8 13.8h6.4M2.6 7.4l1.6-.4M3.2 3.2l1.4 1', 'M5.2 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
  hockey: ['M17 3 9.8 16.2c-.4.8-1.3 1.3-2.2 1.3H4', 'M13.5 16.5h5.6a1.2 1.2 0 0 1 1.2 1.2v.9a1.2 1.2 0 0 1-1.2 1.2h-5.6a1.2 1.2 0 0 1-1.2-1.2v-.9a1.2 1.2 0 0 1 1.2-1.2z'],
  baseball: ['M14 17.5a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0', 'M5.57 19.57 19.06 8.06A2.2 2.2 0 0 0 15.94 4.94L4.43 18.43zM3.1 19.6a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0'],
  golf: ['M8.5 20.5V3.2M4.5 20.2c1.6.9 6.4.9 8 0M15.5 18.6a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0', 'M9.2 3.2c3.3.5 6 1.6 9.3 3.6-3.3 2-6 3.1-9.3 3.6z'],
  tennis: ['M5.06 5.06A6 4.4 45 1 0 13.54 13.54A6 4.4 45 1 0 5.06 5.06M13.6 13.6l6.2 6.2M6.9 4.77l6.93 6.93M4.77 6.9l6.93 6.93M10.71 5.2 5.2 10.71M13.4 7.89 7.89 13.4', 'M15.8 5.7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0'],
  volleyball: ['M12 3.25a8.75 8.75 0 1 0 0 17.5a8.75 8.75 0 1 0 0-17.5M12 12C9.5 9.5 9.5 6 12 3.5M12 12c3.42-.91 6.45.84 7.36 4.25M12 12c-.91 3.42-3.95 5.17-7.36 4.25', 'M12 12c-.91 3.42-3.95 5.17-7.36 4.25A8.5 8.5 0 0 1 12 3.5C9.5 6 9.5 9.5 12 12z'],
  skate: ['M2.12 12.7c.92 1.15 2.02 1.67 3.5 1.41l12.41-2.19c1.48-.26 2.34-1.12 2.8-2.52M7.39 13.8l.4 2.26M16.26 12.23l.4 2.27', 'M6.06 18.3A2.1 2.1-10 1 0 10.19 17.57A2.1 2.1-10 1 0 6.06 18.3M14.92 16.73A2.1 2.1-10 1 0 19.06 16.01A2.1 2.1-10 1 0 14.92 16.73'],
  bike: ['M2.2 15.5a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0-7.6 0M14.2 15.5a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0-7.6 0M6 15.5 9.5 9.5h6.5M9.5 9.5l2.3 6 4.2-6M6 15.5h5.8M16 9.5l2 6M15.3 7h2.4', 'M7.6 7.4h3.8c.5 0 .6.6.2.8-1 .5-2.4.6-3.6.4-.7-.1-1-.8-.4-1.2z'],
  swim: ['M4.8 13.2 9.8 8.4l4.6 4.4M2.8 17.2c1.5 1 3 1 4.6 0s3.1-1 4.6 0 3.1 1 4.6 0 3.1-1 4.6 0', 'M14.6 8.6a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0'],
  ski: ['M14.3 7 10.6 11.4l3.4 2.6-2 4.2M13.6 8.2l3.6 2.2M17.2 10.4 15.6 19M4 16.6l15.2 4.4c.9.3 1.8-.1 2.1-1', 'M13.6 4.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],
  bowling: ['M8.5 3C7.3 3 6.5 4 6.7 5.3c.2 1.2.8 2 .8 3.3 0 1.4-2.3 3.6-2.3 7.1 0 2.2.6 3.9 1.4 5.3h3.8c.8-1.4 1.4-3.1 1.4-5.3 0-3.5-2.3-5.7-2.3-7.1 0-1.3.6-2.1.8-3.3C10.5 4 9.7 3 8.5 3zM7.3 8.2h2.4', 'M11.9 16.2a4.3 4.3 0 1 0 8.6 0a4.3 4.3 0 1 0-8.6 0M14.25 14.4a.75.75 0 1 0 1.5 0a.75.75 0 1 0-1.5 0M16.55 14.2a.75.75 0 1 0 1.5 0a.75.75 0 1 0-1.5 0M15.65 16.5a.75.75 0 1 0 1.5 0a.75.75 0 1 0-1.5 0'],
  iceskate: ['M4.5 20.5h14.2c1.5 0 2.6-1.1 2.6-2.6M8.5 16.5v4M17 16.5v4', 'M6.5 3.5h5v6.2l5.8 2.1c1.6.6 2.7 2 2.7 3.6v1.1H6.5z'],
  disc: ['M4.6 13.8c3.6 2.4 13.4 1.3 16.6-3.6M1.8 8.2h2.6M2.6 5.4h2.6', 'M4.39 11.59A8.6 2.8-12 1 0 21.21 8.01A8.6 2.8-12 1 0 4.39 11.59z'],
  // places and things to do
  playground: ['M4 21V6.5M8 21V6.5M4 11h4M4 16h4M4 6.5h6.5', 'M9.5 6.5h1.6c1.7 0 2.8.9 3.6 2.6l3.5 7.5c.6 1.3 1.6 2.1 3 2.1v2.3c-2.4 0-4.2-1.3-5.2-3.4l-3.4-7.4c-.4-.9-1.1-1.4-2-1.4H9.5z'],
  escape: ['M8 10.5V8a4 4 0 0 1 8 0v2.5', 'M7 10.5h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM12 13a1.7 1.7 0 0 0-.85 3.17v2.13h1.7v-2.13A1.7 1.7 0 0 0 12 13z'],
  arcade: ['M5.5 14.5h13a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-3a1.5 1.5 0 0 1 1.5-1.5zM11 14.5 9 8.4M16.2 11.8v.01', 'M5.5 6a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0-5.8 0'],
  steam: ['M8 12.5c-1.2-1.4-1.2-2.8 0-4.2s1.2-2.8 0-4.2M12 12.5c-1.2-1.4-1.2-2.8 0-4.2s1.2-2.8 0-4.2M16 12.5c-1.2-1.4-1.2-2.8 0-4.2s1.2-2.8 0-4.2', 'M3.5 15h17c0 3.3-3.8 5.8-8.5 5.8S3.5 18.3 3.5 15z'],
  yoga: ['M12 7.2v5.6M12 8.6c-1.2 2-2.8 3.4-5.2 4.2M12 8.6c1.2 2 2.8 3.4 5.2 4.2', 'M9.9 4.6a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0-4.2 0M3.5 17.5c2.5-2.7 5.4-3.8 8.5-3.8s6 1.1 8.5 3.8c-2.6 1.3-5.5 1.8-8.5 1.8s-5.9-.5-8.5-1.8z'],
  museum: ['M6 11v6.5M10 11v6.5M14 11v6.5M18 11v6.5M4 20.5h16', 'M11.1 3.3a1.8 1.8 0 0 1 1.8 0l7 4.1c.7.4.4 1.4-.4 1.4H4.5c-.8 0-1.1-1-.4-1.4z'],
  beach: ['M11.33 11.7 13.2 20.5M3.5 20.5c2.8-1.2 5.7-1.2 8.5 0s5.7 1.2 8.5 0', 'M3.01 13.46A8.5 8-12 0 1 19.64 9.93C17.97 9.26 16.75 9.52 15.49 10.81 13.81 10.15 12.59 10.41 11.33 11.7 9.65 11.03 8.43 11.29 7.17 12.58 5.5 11.91 4.27 12.17 3.01 13.46z'],
  dog: ['M7.6 9.2a4.4 3.6 0 0 1 8.8 0v4a4.4 4.4 0 0 1-8.8 0zM10.2 11v.01M13.8 11v.01', 'M8 6.6C6.4 5.4 4 5.8 3.6 7.9l-.7 4.4c-.2 1.3 1.3 2.1 2.3 1.1L7.6 11zM16 6.6c1.6-1.2 4-.8 4.4 1.3l.7 4.4c.2 1.3-1.3 2.1-2.3 1.1L16.4 11zM10.6 13.6h2.8c.5 0 .7.5.4.9l-1.3 1.3a.7.7 0 0 1-1 0l-1.3-1.3c-.3-.4-.1-.9.4-.9z'],
  zoo: ['M10.4 4.6 9.8 2.4M12.6 4.4l.4-2.1M9 6.6 6.8 5.8', 'M6 21.5 8.6 10.2C8.8 9.2 8.6 8 8.8 7 9.1 5.4 10.4 4.4 12 4.4 13.3 4.4 14.4 5 15.6 5.8L18.8 7.8C19.6 8.3 19.7 9.4 19 10 18.5 10.4 17.8 10.5 17.2 10.3L14.8 9.5C14.1 9.3 13.4 9.7 13.2 10.4L10.6 21.5zM9.4 14.6a1 1 0 1 0 2 0a1 1 0 1 0-2 0M8.6 18.6a.9.9 0 1 0 1.8 0a.9.9 0 1 0-1.8 0M10.4 11.2a.8.8 0 1 0 1.6 0a.8.8 0 1 0-1.6 0M12.6 6.6a.7.7 0 1 0 1.4 0a.7.7 0 1 0-1.4 0'],
  farm: ['M4.6 11.6V21h14.8v-9.4M9 21v-5.6h6V21M9 15.4l6 5.6M15 15.4 9 21M3 21h18', 'M2.9 10.4 5.6 5.2 12 2.4l6.4 2.8 2.7 5.2c.2.5-.1 1-.6 1H3.5c-.5 0-.8-.5-.6-1zM10.8 5.6h2.4v2.8h-2.4z'],
  xmas: ['M12 7 7.5 12.2h2.7L6 17.5h12l-4.2-5.3h2.7zM12 17.5v3.3', 'M12 1.3l.79 2.01 2.16.13-1.67 1.38.54 2.09L12 5.75l-1.82 1.16.54-2.09-1.67-1.38 2.16-.13z'],
  santa: ['M5 15.5h9.5a1.8 1.8 0 0 1 0 3.6H5a1.8 1.8 0 0 1 0-3.6zM17.6 13.8a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0', 'M5.2 15.5C5.6 10.2 8.6 5.8 13 5.2c3.1-.4 5.3 1.6 5.9 4.8l.3 1.8h-2c-.5-1.6-1.4-2.5-2.5-2.4-1.3.1-1.2 2.6-.2 6.1z'],
  axe: ['M2.68 19.76L10.39 10.57', 'M12.14 5.38L15.36 8.08C17.48 8.03 19.59 8.63 21.25 9.76C21.64 10.08 21.69 10.65 21.29 10.97C18.82 12.81 16.77 15.27 15.38 18.01C15.13 18.46 14.57 18.51 14.18 18.19C12.78 16.75 11.83 14.78 11.5 12.67L8.28 9.97A0.8 0.8 40 0 1 8.18 8.85L11.01 5.48A0.8 0.8 40 0 1 12.14 5.38ZM19.09 10.16C17.16 11.68 15.36 13.83 14.2 15.99L13.17 15.51C14.46 13.2 16.39 10.9 18.44 9.23Z'],
  kart: ['M5.5 21V3.5M5.5 4h14v9h-14', 'M5.5 4H9v3H5.5zM12.5 4H16v3h-3.5zM9 7h3.5v3H9zM16 7h3.5v3H16zM5.5 10H9v3H5.5zM12.5 10H16v3h-3.5z'],
  shopping: ['M3.5 8H12v9.5H3.5zM5.8 8V6.4a1.95 1.95 0 0 1 3.9 0V8M13.5 11V9.6a2 2 0 0 1 4 0V11', 'M11 11h9l.6 9.2c0 .5-.4.8-.9.8h-8.4c-.5 0-.9-.3-.9-.8z'],
  movie: ['M4 10.5h16V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z', 'M3.1 5.61 18.63 1.74 19.45 5.04 3.93 8.91zM6.21 4.84 8.73 4.21 7.91 7.92 5.38 8.55zM11.45 3.53 13.97 2.9 13.15 6.61 10.62 7.24zM16.69 2.22 18.63 1.74 18.77 2.32 18.09 5.38 15.86 5.93z'],
  target: ['M12 3.5a8.5 8.5 0 1 0 8.5 8.5M12 7.4a4.6 4.6 0 1 0 4.6 4.6M12 12l8-8M17.5 3.5 20 4l.5 2.5', 'M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],
  kids: ['M5.4 13.4a6.6 6.6 0 1 0 13.2 0a6.6 6.6 0 1 0-13.2 0M9.2 15.8a2.8 2.1 0 1 0 5.6 0a2.8 2.1 0 1 0-5.6 0M9.6 11.4v.01M14.4 11.4v.01', 'M4.2 7.4a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M14.6 7.4a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M11 14.6h2c.4 0 .6.4.4.7l-1 1a.6.6 0 0 1-.8 0l-1-1c-.2-.3 0-.7.4-.7z'],
  hiking: ['M7 9V19a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 17 19V9M10.5 3.6a1.5 1.5 0 0 1 3 0M9.6 14.4h4.8v3.4H9.6zM7 12.4H5.4v5.2H7M17 12.4h1.6v5.2H17', 'M7 10.2V8.6a5 5 0 0 1 10 0v1.6c-1.5.9-3.2 1.3-5 1.3s-3.5-.4-5-1.3z'],
  // the broad piles: the fallback when nothing more specific is known
  music: ['M9.5 17V6l9.5-2v11', 'M4.7 17a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0M14.2 15a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0'],
  comedy: ['M12 3.25a8.75 8.75 0 1 0 0 17.5a8.75 8.75 0 1 0 0-17.5M7.6 10.2q1.4-1.8 2.8 0M13.6 10.2q1.4-1.8 2.8 0', 'M7.4 13.2h9.2a4.6 4.6 0 0 1-9.2 0z'],
  trophy: ['M7 5.5H4.6c0 2.6 1.2 4.3 3.2 5M17 5.5h2.4c0 2.6-1.2 4.3-3.2 5M12 14.5v5M8.5 20h7', 'M7 4h10v5a5 5 0 0 1-10 0z'],
  trivia: ['M8 8.5a4 4 0 1 1 6 3.46c-1.25.72-2 1.7-2 3.04v.5', 'M10.5 19.3a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0'],
  theater: ['M10.5 3c3.6-1.3 7.4-1.3 11 0v5a5.5 5.5 0 0 1-11 0zM13.2 6.2l1.6.7M18.8 6.2l-1.6.7M14.2 10.8a2.6 2.6 0 0 1 3.6 0', 'M3 9.1c3.6-1.3 7.4-1.3 11 0v5.4a5.5 5.5 0 0 1-11 0zM5.1 12a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0-2.2 0M9.7 12a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0-2.2 0M6 14.8h5a2.5 2.5 0 0 1-5 0z'],
  food: ['M6 3v5a2.5 2.5 0 0 0 5 0V3M8.5 3v18M18 13v8', 'M18 3c-2.5 1.2-3.6 3.8-3.6 7v3.5H18z'],
  nightlife: ['M4.5 4h15L12 12.5zM12 12.5V20M8 20h8', 'M7.3 7.2h9.4L12 12.5z'],
  family: ['M9 4a3 3 0 1 0 0 6a3 3 0 1 0 0-6M3.5 20a5.5 5.5 0 0 1 11 0', 'M14.7 11.4a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M13.6 20.2a3.4 3.4 0 0 1 6.8 0z'],
  art: ['M12 3a9 9 0 1 0 0 18c1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.7 1.7-1.7H16a5 5 0 0 0 5-5c0-4-4-7.2-9-7.2z', 'M6.2 12.1a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0M7.7 7.8a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0M12.2 6.5a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0M15.9 9.2a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0'],
  workshop: ['M12 6.5c-2-1.6-4.8-2.2-8-2v13c3.2-.2 6 .4 8 2 2-1.6 4.8-2.2 8-2v-13c-3.2-.2-6 .4-8 2zM12 6.5v13', 'M14.8 5.2h2.8v6.6l-1.4-1.2-1.4 1.2z'],
  tours: ['M12 3.5V21M8.5 21h7', 'M12.5 4.5h6l2.5 2.5-2.5 2.5h-6zM11.5 11.5h-6L3 14l2.5 2.5h6z'],
  dice: ['M12 3.25l7.6 4.4v8.7L12 20.75l-7.6-4.4v-8.7zM4.4 7.65 12 12l7.6-4.35M12 12v8.75M8.2 14.2v.01M15.8 14.2v.01', 'M12 3.25l7.6 4.4L12 12 4.4 7.65zM10.4 7.6a1.6 1 0 1 0 3.2 0a1.6 1 0 1 0-3.2 0'],
  fitness: ['M2.2 9.5v5M21.8 9.5v5M8.5 12h7', 'M4.5 7.25A1.25 1.25 0 0 1 5.75 6h1.5A1.25 1.25 0 0 1 8.5 7.25v9.5A1.25 1.25 0 0 1 7.25 18h-1.5A1.25 1.25 0 0 1 4.5 16.75zM15.5 7.25A1.25 1.25 0 0 1 16.75 6h1.5a1.25 1.25 0 0 1 1.25 1.25v9.5A1.25 1.25 0 0 1 18.25 18h-1.5a1.25 1.25 0 0 1-1.25-1.25z'],
  parks: ['M12 21v-5.5M12 19l2.4-1.9', 'M7.5 15.5a4 4 0 0 1-1.2-7.8 5.7 5.7 0 0 1 11.4 0 4 4 0 0 1-1.2 7.8z'],
  amusement: ['M12 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14M7.05 5.05l9.9 9.9M16.95 5.05l-9.9 9.9M8.5 21 12 10l3.5 11M6.5 21h11', 'M15.15 5.05a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0M15.15 14.95a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0M5.25 14.95a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0M5.25 5.05a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0'],
  action: ['M4.6 5.2 6.4 7M19.4 18.8l-1.8-1.8', 'M13.5 2.75 5.5 13.25h6l-1 8 8-10.5h-6z'],
  wellness: ['M12 17c-3.6 0-6.8-1.9-8-5.2 1.9-.4 3.9 0 5.6 1M12 17c3.6 0 6.8-1.9 8-5.2-1.9-.4-3.9 0-5.6 1M5.5 20.5h13', 'M12 4.5c1.9 2.2 2.6 5.2 2 8.2-.4 1.6-1 3-2 4.3-1-1.3-1.6-2.7-2-4.3-.6-3 .1-6 2-8.2z'],
  outdoors: ['M2.75 19.5 9 8.5l3.3 5.7M8.75 19.5 14.5 8l6.75 11.5zM2.75 19.5h18.5', 'M14.5 8l2.64 4.5-1.24.9-1.3-1-1.3 1-1.05-.9z'],
  climbing: ['M12.3 9.4 15 7.6l1.6-3.4M11.1 9.4 8.4 8.4 7 5.6M11.6 8.8 11 14.2M11.3 14.2l3.3-1.2.9 4.2M10.9 14.2l-1.1 3.4-.4 3.6', 'M9.9 6.4a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15.7 3.2c.2-1 1.4-1.4 2.2-.8.8.6.6 1.8-.3 2.1-1 .4-2.1-.3-1.9-1.3zM4.9 4.6c.2-.9 1.3-1.3 2-.7.7.5.6 1.6-.2 1.9-.9.3-2-.3-1.8-1.2zM15.6 17.6c.2-.9 1.3-1.3 2-.7.7.5.6 1.6-.2 1.9-.9.3-2-.3-1.8-1.2z']
};
// the most specific key wins: the listing's emoji, then its music genre, then its category, then its broad pile
const EMOJI_GLYPH = {
  '🎷': 'jazz', '🎧': 'dj', '💿': 'dj', '🎻': 'piano', '🎹': 'piano', '🪕': 'folk', '🎤': 'mic', '🤠': 'country', '💃': 'dance', '🕺': 'dance', '🩰': 'dance',
  '⚽': 'soccer', '🏈': 'football', '🏀': 'basketball', '🏒': 'hockey', '⚾': 'baseball', '⛳': 'golf', '🏌': 'golf', '🎾': 'tennis', '🏸': 'tennis', '🏓': 'tennis',
  '🏐': 'volleyball', '🛹': 'skate', '🚴': 'bike', '🚲': 'bike', '🚵': 'bike', '🏊': 'swim', '🤽': 'swim', '💦': 'swim', '⛷': 'ski', '🏂': 'ski', '🎳': 'bowling',
  '⛸': 'iceskate', '🥏': 'disc', '🛝': 'playground', '🔐': 'escape', '🔒': 'escape', '🕹': 'arcade', '🎮': 'arcade', '👾': 'arcade', '🥽': 'arcade',
  '♨': 'steam', '🧖': 'steam', '🧘': 'yoga', '🏛': 'museum', '🏖': 'beach', '🌊': 'beach', '🐕': 'dog', '🐶': 'dog', '🦁': 'zoo', '🐯': 'zoo', '🦒': 'zoo',
  '🐑': 'farm', '🐄': 'farm', '🐐': 'farm', '🎄': 'xmas', '🎅': 'santa', '🤶': 'santa', '🪓': 'axe', '🏎': 'kart', '🏁': 'kart', '🛍': 'shopping', '🎬': 'movie',
  '🍿': 'movie', '🎯': 'target', '🔫': 'target', '👶': 'kids', '🧒': 'kids', '🎈': 'kids', '🥾': 'hiking', '🎒': 'hiking', '😂': 'comedy', '🤣': 'comedy', '🏆': 'trophy',
  '🧠': 'trivia', '🎭': 'theater', '🍽': 'food', '🍸': 'nightlife', '🍺': 'nightlife', '👨‍👩‍👧‍👦': 'family', '🎨': 'art', '🖼': 'art', '🏺': 'art',
  '🛠': 'workshop', '🔧': 'workshop', '🧭': 'tours', '🗺': 'tours', '🎲': 'dice', '🧩': 'dice', '🏋': 'fitness', '💪': 'fitness', '🌳': 'parks', '🌲': 'parks',
  '🌿': 'parks', '🎡': 'amusement', '🎢': 'amusement', '🎪': 'amusement', '💥': 'action', '🪂': 'action', '💆': 'wellness', '🏞': 'outdoors', '🏔': 'outdoors',
  '⛰': 'outdoors', '🏕': 'outdoors', '🧗': 'climbing'
};
const GENRE_GLYPH = { jazz: 'jazz', edm: 'dj', rock: 'rock', metal: 'rock', folk: 'folk', classical: 'piano', hiphop: 'hiphop', pop: 'mic', rnb: 'mic', country: 'country', latin: 'latin' };
const CATEGORY_GLYPH = {
  concert: 'rock', dj: 'dj', karaoke: 'mic', dance: 'dance', soccer: 'soccer', football: 'football', basketball: 'basketball', hockey: 'hockey', baseball: 'baseball',
  golf: 'golf', tennis: 'tennis', volleyball: 'volleyball', skateboarding: 'skate', cycling: 'bike', swimming: 'swim', bowling: 'bowling', skating: 'iceskate',
  playground: 'playground', gaming: 'arcade', yoga: 'yoga', spa: 'wellness', museum: 'museum', beach: 'beach', dogs: 'dog', shopping: 'shopping', thrift: 'shopping',
  movie: 'movie', kids: 'kids', hiking: 'hiking', comedy: 'comedy', trivia: 'trivia', 'food & drink': 'food', brewery: 'nightlife', party: 'nightlife',
  family: 'family', art: 'art', gallery: 'art', pottery: 'art', workshop: 'workshop', class: 'workshop', 'board games': 'dice', poker: 'dice', gym: 'fitness',
  fitness: 'fitness', park: 'parks', nature: 'parks', garden: 'parks', picnic: 'parks', outdoors: 'outdoors', camping: 'outdoors', climbing: 'climbing'
};
// ?pins=emoji brings back the emoji pins, for comparing
let EMOJI_PINS = new URLSearchParams(location.search).get('pins') === 'emoji';
const own = (m, k) => typeof k === 'string' && Object.hasOwn(m, k) ? m[k] : null;
function glyphKey(p) {
  if (EMOJI_PINS) return null;
  const l = p.l, e = own(EMOJI_GLYPH, String(l.icon_override || '').replace(/️/g, ''));
  if (e) return e;
  // genre before category: "concert" and 🎸 only say live music, the genre says which
  for (const g of Array.isArray(l.genres) ? l.genres : []) if (own(GENRE_GLYPH, g)) return GENRE_GLYPH[g];
  if (own(CATEGORY_GLYPH, l.category)) return CATEGORY_GLYPH[l.category];
  // else its first pile that has a glyph; event "games" is sports, place "games" is play
  for (const c of Array.isArray(l.piles) ? l.piles : []) {
    const k = c === 'games' ? (p.kind === 'rec' ? 'dice' : 'trophy') : c === 'sports' ? 'trophy' : c;
    if (Object.hasOwn(GLYPH, k)) return k;
  }
  return null;
}
// optical size: the stroke thickens as the glyph shrinks, so it reads like Val's 1.75 at 24 px at every size
const glyphStroke = px => Math.min(2.6, Math.max(1.75, 36 / px));
// the solid part draws after the line so it sits in front; the line draws itself in (stroke-dasharray on .g path), the solid has no stroke and just fades in
const glyphSvg = (k, px) => '<svg class="g" viewBox="0 0 24 24" width="' + px + '" height="' + px + '" fill="none" stroke="currentColor" stroke-width="' +
  glyphStroke(px) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="' + GLYPH[k][0] +
  '"/><path class="f" d="' + GLYPH[k][1] + '" fill="currentColor" fill-rule="evenodd" stroke="none"/></svg>';
// the same glyph inside another svg, centred on x, y, px wide
const glyphG = (k, x, y, px) => '<g class="g" fill="none" stroke="#121212" stroke-width="' + glyphStroke(px) + '" stroke-linecap="round" stroke-linejoin="round"' +
  ' transform="translate(' + (x - px / 2).toFixed(2) + ' ' + (y - px / 2).toFixed(2) + ') scale(' + (px / 24).toFixed(4) + ')"><path pathLength="1" d="' + GLYPH[k][0] +
  '"/><path class="f" d="' + GLYPH[k][1] + '" fill="#121212" fill-rule="evenodd" stroke="none"/></g>';
// the mark for the details page and lists: the glyph, else Val's centre dot (or the emoji when comparing)
function markEl(p, px, emo) {
  const k = glyphKey(p), s = make('span', 'e');
  if (EMOJI_PINS) s.textContent = emo;
  else s.innerHTML = k ? glyphSvg(k, px) : '<svg class="g" viewBox="0 0 24 24" width="' + px + '" height="' + px + '" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor"/></svg>';
  return s;
}
// a group's marks: its most common glyphs, or emoji when comparing
function topMarks(ms) {
  if (EMOJI_PINS) return topEmoji(ms);
  const c = new Map();
  for (const p of ms) { const k = glyphKey(p); if (k) c.set(k, (c.get(k) || 0) + 1); }
  return [...c].sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
}

// ?sheet=glyphs: every glyph as its emoji pin next to its glyph pin, at map size and 3x, labelled with what selects it, drawn by the map's own code
if (new URLSearchParams(location.search).get('sheet') === 'glyphs') addEventListener('load', () => {
  const PILE_EMO = { music: '🎵', comedy: '🎤', trophy: '🏒', trivia: '🧠', theater: '🎭', food: '🍽️', nightlife: '🍸', family: '👨‍👩‍👧', art: '🎨', workshop: '🛠️',
    tours: '🧭', dice: '🎳', fitness: '🏋️', parks: '🌳', amusement: '🎡', action: '🪓', wellness: '🧖', outdoors: '🥾', climbing: '🧗' };
  const sheet = make('div'); sheet.id = 'sheet';
  const fig = (label, ...els) => { const f = make('figure'); f.append(...els, make('figcaption', null, label)); sheet.append(f); };
  const both = (a, a3, b, b3) => { const x1 = make('div'), x3 = make('div', 'x3'); x1.style.cssText = x3.style.cssText = 'display:flex;gap:12px'; x1.append(a, b); x3.append(a3, b3); return [x1, x3]; };
  const of = m => Object.keys(m).filter(x => m[x] === k);
  let k;
  for (k in GLYPH) {
    const em = of(EMOJI_GLYPH), gs = of(GENRE_GLYPH), cs = of(CATEGORY_GLYPH);
    const pile = k === 'trophy' ? 'sports' : k === 'dice' ? 'games' : Object.hasOwn(PILE_EMO, k) ? k : null;
    // the glyph pin is selected the way a real listing would be: its emoji, else its genre, else its category, else its pile
    const l = { icon_override: em[0] || '', genres: em.length ? null : gs.slice(0, 1), category: em.length || gs.length ? null : cs[0] || null, piles: pile ? [pile] : [] };
    const p = { kind: k === 'dice' ? 'rec' : 'live', tier: k === 'dice' ? 'rec' : 'live', promo: false, l }, emo = em[0] || PILE_EMO[k] || (k === 'rock' ? '🎸' : '🎵');
    if (glyphKey(p) !== k) console.warn('sheet: ' + k + ' is not selected by its own row');
    EMOJI_PINS = true; const q = { ...p, l: { icon_override: emo } }, a = pinEl(q, 1), a3 = pinEl(q, 1); EMOJI_PINS = false;
    fig(k + ': ' + [em.join(' '), gs.length ? 'genre ' + gs.join(', ') : '', cs.length ? 'category ' + cs.join(', ') : '', pile ? 'pile ' + pile : ''].filter(Boolean).join(' · '),
      ...both(a, a3, pinEl(p, 1), pinEl(p, 1)));
  }
  fig('Not sorted yet: Val\'s dot', ...both(pinEl({ kind: 'rec', tier: 'rec', promo: false, l: {} }, 1), pinEl({ kind: 'rec', tier: 'rec', promo: false, l: {} }, 1), make('div'), make('div')));
  const { live: L, rec: R, hi: H } = COL, g = ks => ks.map((c, i) => ({ kind: i % 2 ? 'rec' : 'live', tier: i % 2 ? 'rec' : 'live', promo: false, l: { piles: [c] } }));
  for (const [w, cnt, n, ms, label] of [[54, { [L]: 2, [R]: 5 }, 7, g(['parks', 'parks', 'music']), 'Group of 7, one mark'],
    [80, { [L]: 20, [R]: 40, [H]: 4 }, 64, g(['music', 'parks', 'music', 'comedy', 'parks', 'music']), 'Group of 64, two marks'],
    [96, { [L]: 150, [R]: 80, [H]: 4 }, 240, g(['music', 'parks', 'theater', 'music', 'parks', 'music']), 'Group of 240, three marks']]) {
    EMOJI_PINS = true; const a = groupPin(w, cnt, n, ['🎸', '🌳', '🎭'].slice(0, w >= 90 ? 3 : w >= 72 ? 2 : 1)); EMOJI_PINS = false;
    const b = groupPin(w, cnt, n, topMarks(ms)), x1 = make('div'); x1.style.cssText = 'display:flex;gap:12px;align-items:flex-end'; x1.append(a, b);
    fig(label + ', emoji then glyph', x1);
  }
  document.body.append(sheet);
});
