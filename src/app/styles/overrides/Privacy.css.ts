import { globalStyle } from '@vanilla-extract/css';

const blurEffect = {
  filter: 'blur(25px) grayscale(100%)',
  transition: 'filter 0.2s ease-in-out, opacity 0.2s ease-in-out',
  opacity: 0.7,
};

const unblurEffect = {
  filter: 'blur(0) grayscale(0)',
  opacity: 1,
};

// media blur
globalStyle(
  `.maretrix-blur-media img:not([class*="Avatar"]):not([class*="Emoticon"]), .maretrix-blur-media video`,
  blurEffect
);
globalStyle(
  `.maretrix-blur-media img:not([class*="Avatar"]):not([class*="Emoticon"]):hover, .maretrix-blur-media video:hover`,
  unblurEffect
);

// avatar blur
globalStyle(`.maretrix-blur-avatars [class*="Avatar"]`, blurEffect);
globalStyle(`.maretrix-blur-avatars [class*="Avatar"]:hover`, unblurEffect);

// emote blur
globalStyle(`.maretrix-blur-emotes [class*="Emoticon"]`, blurEffect);
globalStyle(`.maretrix-blur-emotes [class*="Emoticon"]:hover`, unblurEffect);
