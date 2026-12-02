import { useId } from 'react';

/**
 * Ilustrasi.
 */
export default function HeroScene({ scene, className }) {
  const id = useId();
  const skyId = `${id}-sky`;
  const shadeId = `${id}-shade`;
  const [far, middle, near] = scene.layers;
  const [snow, snowMiddle] = scene.snow;

  return (
    <svg className={className} viewBox="0 0 760 944" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={scene.sky[0]} />
          <stop offset="0.55" stopColor={scene.sky[1]} />
          <stop offset="1" stopColor={scene.sky[2]} />
        </linearGradient>
        <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f2a44" stopOpacity="0" />
          <stop offset="1" stopColor="#151d31" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      <rect width="760" height="944" fill={`url(#${skyId})`} />
      {scene.sun && <circle {...scene.sun} />}

      <path d="M0 560 140 380 230 470 360 250 470 420 560 330 760 520V944H0Z" fill={far} />
      <path d="M360 250 392 300 372 296 352 318 338 292Z" fill={snow} />
      <path d="M140 380 165 415 150 412 132 428 122 404Z" fill={snow} />
      <path d="M560 330 585 362 570 360 552 376 543 352Z" fill={snow} />

      <path d="M0 660 120 540 250 640 380 500 520 630 640 560 760 640V944H0Z" fill={middle} />
      <path d="M380 500 410 540 392 536 372 556 360 530Z" fill={snowMiddle} />

      <path d="M0 780 180 690 330 760 500 680 760 780V944H0Z" fill={near} />
      <rect width="760" height="944" fill={`url(#${shadeId})`} />
    </svg>
  );
}
