import { useState } from 'react';
import type { Product } from '../types/store';

interface GarmentVisualProps {
  product: Product;
  className?: string;
  preferIllustration?: boolean;
}

/**
 * Renders either the seamless studio product photograph (with mix-blend-multiply
 * so white studio backgrounds dissolve cleanly onto gelato pastel surfaces) or a
 * richly shaded bespoke flat-lay fashion SVG silhouette.
 */
export function GarmentVisual({
  product,
  className = 'w-full h-full',
  preferIllustration = false,
}: GarmentVisualProps) {
  const [imageFailed, setImageFailed] = useState(false);

  if (product.image && !preferIllustration && !imageFailed) {
    return (
      <img
        src={product.image}
        alt={product.name}
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className={`${className} object-contain select-none pointer-events-none drop-shadow-[0_14px_20px_rgba(20,20,22,0.12)]`}
        draggable={false}
      />
    );
  }

  return (
    <div
      className={`${className} flex items-center justify-center select-none pointer-events-none`}
      role="img"
      aria-label={product.name}
    >
      <GarmentSvg product={product} />
    </div>
  );
}

function GarmentSvg({ product }: { product: Product }) {
  const main = product.colourHex;
  const dark = product.secondaryHex ?? product.colourHex;
  const gid = `g-${product.id}`;

  switch (product.shape) {
    case 'cable-knit':
    case 'sweatshirt':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full drop-shadow-[0_12px_18px_rgba(20,20,22,0.12)]">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={main} />
              <stop offset="100%" stopColor={dark} />
            </linearGradient>
          </defs>
          {/* Body + sleeves */}
          <path
            d="M72 34 C90 48, 130 48, 148 34 L178 48 L206 138 L178 148 L160 88 L160 184 L60 184 L60 88 L42 148 L14 138 L42 48 Z"
            fill={`url(#${gid})`}
            stroke="rgba(20,20,22,0.10)"
            strokeWidth="1.2"
          />
          {/* Crew rib collar */}
          <path
            d="M74 34 C90 54, 130 54, 146 34 C132 41, 88 41, 74 34 Z"
            fill={dark}
            stroke="rgba(20,20,22,0.16)"
            strokeWidth="1"
          />
          {/* Ribbed hem */}
          <rect x="60" y="170" width="100" height="14" rx="2" fill={dark} opacity="0.55" />
          {/* Cuffs */}
          <path d="M16 134 L42 142 L40 150 L14 141 Z" fill={dark} opacity="0.55" />
          <path d="M204 134 L178 142 L180 150 L206 141 Z" fill={dark} opacity="0.55" />
          {/* Subtle knit seam lines */}
          <path d="M62 84 L64 170 M158 84 L156 170" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          <path d="M74 34 L60 88 M146 34 L160 88" stroke="rgba(20,20,22,0.12)" strokeWidth="1" />
        </svg>
      );

    case 'knit-polo':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full drop-shadow-[0_12px_18px_rgba(20,20,22,0.12)]">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={main} />
              <stop offset="100%" stopColor={dark} />
            </linearGradient>
          </defs>
          <path
            d="M74 34 L146 34 L178 52 L202 150 L176 156 L158 90 L158 184 L62 184 L62 90 L44 156 L18 150 L42 52 Z"
            fill={`url(#${gid})`}
            stroke="rgba(20,20,22,0.12)"
            strokeWidth="1.2"
          />
          {/* Open johnny collar */}
          <path d="M74 34 L110 74 L94 34 Z" fill={dark} opacity="0.7" />
          <path d="M146 34 L110 74 L126 34 Z" fill={dark} opacity="0.7" />
          <path d="M98 62 L110 86 L122 62" fill="#2c3035" opacity="0.28" />
          {/* Rib hem */}
          <rect x="62" y="171" width="96" height="13" fill={dark} opacity="0.45" />
          <path d="M19 144 L44 150 L43 157 L18 151 Z" fill={dark} opacity="0.5" />
          <path d="M201 144 L176 150 L177 157 L202 151 Z" fill={dark} opacity="0.5" />
        </svg>
      );

    case 'cardigan':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full drop-shadow-[0_12px_18px_rgba(20,20,22,0.12)]">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={main} />
              <stop offset="100%" stopColor={dark} />
            </linearGradient>
          </defs>
          <path
            d="M78 32 C94 46, 126 46, 142 32 L174 48 L200 156 L176 160 L158 90 L158 184 L62 184 L62 90 L44 160 L20 156 L46 48 Z"
            fill={`url(#${gid})`}
            stroke="rgba(20,20,22,0.11)"
            strokeWidth="1.2"
          />
          {/* Placket */}
          <rect x="106" y="42" width="8" height="142" fill={dark} opacity="0.35" />
          {[58, 82, 106, 130, 154].map((cy) => (
            <circle key={cy} cx="110" cy={cy} r="2.6" fill="#fffdf6" stroke="rgba(20,20,22,0.2)" strokeWidth="0.6" />
          ))}
          <path d="M78 32 C94 46, 126 46, 142 32" fill="none" stroke={dark} strokeWidth="5" opacity="0.45" />
          <rect x="62" y="172" width="96" height="12" fill={dark} opacity="0.35" />
        </svg>
      );

    case 'corduroy-jacket':
    case 'overshirt':
    case 'suede-bomber':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full drop-shadow-[0_14px_20px_rgba(20,20,22,0.16)]">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={main} />
              <stop offset="100%" stopColor={dark} />
            </linearGradient>
          </defs>
          <path
            d="M74 30 L146 30 L180 48 L202 162 L176 168 L159 94 L159 186 L61 186 L61 94 L44 168 L18 162 L40 48 Z"
            fill={`url(#${gid})`}
            stroke="rgba(20,20,22,0.18)"
            strokeWidth="1.2"
          />
          {/* Subtle vertical corduroy ribs if corduroy */}
          {product.shape === 'corduroy-jacket' && (
            <g opacity="0.16" stroke="#141416" strokeWidth="1">
              {[72, 82, 92, 128, 138, 148].map((x) => (
                <line key={x} x1={x} y1="42" x2={x} y2="184" />
              ))}
            </g>
          )}
          {/* Collar */}
          <path d="M74 30 L110 56 L146 30 L132 22 L110 34 L88 22 Z" fill={dark} />
          {/* Center placket */}
          <line x1="110" y1="54" x2="110" y2="186" stroke="rgba(20,20,22,0.34)" strokeWidth="2" />
          {[74, 102, 130, 158].map((cy) => (
            <circle key={cy} cx="110" cy={cy} r="2.8" fill="rgba(20,20,22,0.55)" />
          ))}
          {/* Twin flap chest pockets */}
          <rect x="70" y="78" width="28" height="32" rx="2" fill={dark} opacity="0.28" stroke="rgba(20,20,22,0.2)" strokeWidth="0.9" />
          <path d="M70 78 L98 78 L98 90 L84 94 L70 90 Z" fill={dark} opacity="0.52" />
          <rect x="122" y="78" width="28" height="32" rx="2" fill={dark} opacity="0.28" stroke="rgba(20,20,22,0.2)" strokeWidth="0.9" />
          <path d="M122 78 L150 78 L150 90 L136 94 L122 90 Z" fill={dark} opacity="0.52" />
        </svg>
      );

    case 'poplin-shirt':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full drop-shadow-[0_12px_18px_rgba(20,20,22,0.10)]">
          <path
            d="M78 28 L142 28 L178 48 L202 156 L178 162 L159 92 L159 186 C138 194, 82 194, 61 186 L61 92 L42 162 L18 156 L42 48 Z"
            fill={main}
            stroke="rgba(20,20,22,0.16)"
            strokeWidth="1.2"
          />
          <path d="M84 28 L110 56 L136 28 L128 20 L110 34 L92 20 Z" fill={dark} opacity="0.8" />
          <line x1="110" y1="54" x2="110" y2="190" stroke="rgba(20,20,22,0.14)" strokeWidth="1.4" />
          {[72, 98, 124, 150, 174].map((cy) => (
            <circle key={cy} cx="110" cy={cy} r="2.2" fill="#d8d4ca" />
          ))}
        </svg>
      );

    case 'blouse':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full drop-shadow-[0_14px_20px_rgba(20,20,22,0.18)]">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={main} />
              <stop offset="50%" stopColor="#8e284b" />
              <stop offset="100%" stopColor={dark} />
            </linearGradient>
          </defs>
          <path
            d="M80 34 L140 34 L176 54 L196 154 L170 158 L155 96 L157 182 L63 182 L65 96 L50 158 L24 154 L44 54 Z"
            fill={`url(#${gid})`}
          />
          {/* Silk bow tie */}
          <path d="M98 34 C82 26, 76 46, 98 44 L106 42 L94 96 L104 98 L110 46 L116 98 L126 96 L114 42 L122 44 C144 46, 138 26, 122 34 Z" fill={dark} />
          {/* Silk highlights */}
          <path d="M80 86 Q95 120 82 170 M138 82 Q125 120 140 170" stroke="rgba(255,255,255,0.22)" strokeWidth="4" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'boucle-jacket':
    case 'tailored-blazer':
    case 'wool-coat':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full drop-shadow-[0_14px_20px_rgba(20,20,22,0.14)]">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={main} />
              <stop offset="100%" stopColor={dark} />
            </linearGradient>
          </defs>
          <path
            d="M72 26 L148 26 L180 46 L198 164 L174 168 L158 92 L156 186 L64 186 L62 92 L46 168 L22 164 L40 46 Z"
            fill={`url(#${gid})`}
            stroke="rgba(20,20,22,0.14)"
            strokeWidth="1.2"
          />
          {/* Double-breasted lapels */}
          <path d="M76 26 L110 108 L100 108 L64 62 Z" fill={dark} opacity="0.45" />
          <path d="M144 26 L110 108 L120 108 L156 62 Z" fill={dark} opacity="0.45" />
          {[104, 126, 148].map((cy) => (
            <g key={cy}>
              <circle cx="98" cy={cy} r="3" fill="#463e36" />
              <circle cx="122" cy={cy} r="3" fill="#463e36" />
            </g>
          ))}
          <line x1="74" y1="146" x2="96" y2="146" stroke="rgba(20,20,22,0.28)" strokeWidth="2.2" />
          <line x1="124" y1="146" x2="146" y2="146" stroke="rgba(20,20,22,0.28)" strokeWidth="2.2" />
        </svg>
      );

    case 'pleated-trousers':
    case 'wide-trousers':
    case 'denim':
      return (
        <svg viewBox="0 0 220 240" className="w-full h-full drop-shadow-[0_14px_18px_rgba(20,20,22,0.13)]">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor={main} />
              <stop offset="100%" stopColor={dark} />
            </linearGradient>
          </defs>
          <path
            d="M66 16 L154 16 L160 222 L117 222 L110 88 L103 222 L60 222 Z"
            fill={`url(#${gid})`}
            stroke="rgba(20,20,22,0.16)"
            strokeWidth="1.2"
          />
          {/* Waistband & belt loops */}
          <rect x="66" y="16" width="88" height="16" fill={dark} opacity="0.45" />
          <circle cx="110" cy="24" r="2.6" fill="rgba(20,20,22,0.5)" />
          <line x1="110" y1="32" x2="110" y2="88" stroke="rgba(20,20,22,0.24)" strokeWidth="1.4" />
          {/* Crisp pressed pleats / leg creases */}
          <line x1="88" y1="34" x2="84" y2="218" stroke="rgba(20,20,22,0.14)" strokeWidth="1.4" />
          <line x1="132" y1="34" x2="136" y2="218" stroke="rgba(20,20,22,0.14)" strokeWidth="1.4" />
          <path d="M68 40 Q82 48 80 68 M152 40 Q138 48 140 68" fill="none" stroke="rgba(20,20,22,0.18)" strokeWidth="1.2" />
        </svg>
      );

    case 'maxi-skirt':
      return (
        <svg viewBox="0 0 220 240" className="w-full h-full drop-shadow-[0_14px_18px_rgba(20,20,22,0.12)]">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="0.2">
              <stop offset="0%" stopColor={main} />
              <stop offset="100%" stopColor={dark} />
            </linearGradient>
          </defs>
          <path
            d="M78 20 L142 20 L176 218 Q110 230 44 218 Z"
            fill={`url(#${gid})`}
            stroke="rgba(20,20,22,0.12)"
            strokeWidth="1"
          />
          <rect x="78" y="18" width="64" height="12" fill={dark} opacity="0.6" />
          {/* Sunray knife pleats */}
          {[-0.82, -0.62, -0.42, -0.22, 0, 0.22, 0.42, 0.62, 0.82].map((t) => (
            <line
              key={t}
              x1={110 + t * 28}
              y1="30"
              x2={110 + t * 62}
              y2="220"
              stroke="rgba(20,20,22,0.16)"
              strokeWidth={t === 0 ? 1.4 : 1.1}
            />
          ))}
        </svg>
      );

    case 'mini-skirt':
      return (
        <svg viewBox="0 0 220 200" className="w-full h-full drop-shadow-[0_12px_16px_rgba(20,20,22,0.12)]">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={main} />
              <stop offset="100%" stopColor={dark} />
            </linearGradient>
          </defs>
          <path
            d="M66 36 L154 36 L176 156 Q110 166 44 156 Z"
            fill={`url(#${gid})`}
            stroke="rgba(20,20,22,0.14)"
            strokeWidth="1.2"
          />
          <rect x="66" y="36" width="88" height="14" fill={dark} opacity="0.45" />
          <line x1="110" y1="50" x2="110" y2="160" stroke="rgba(20,20,22,0.12)" strokeWidth="1.2" />
          <rect x="68" y="96" width="28" height="20" rx="2" fill={dark} opacity="0.22" />
          <rect x="124" y="96" width="28" height="20" rx="2" fill={dark} opacity="0.22" />
        </svg>
      );

    case 'loafer':
    case 'derby':
      return (
        <svg viewBox="0 0 260 150" className="w-full h-full drop-shadow-[0_14px_14px_rgba(20,20,22,0.18)]">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={main} />
              <stop offset="55%" stopColor={dark} />
              <stop offset="100%" stopColor="#12090b" />
            </linearGradient>
          </defs>
          {/* Back shoe */}
          <g transform="translate(46, -14) scale(0.92)">
            <path d="M22 98 C22 72, 34 52, 54 52 C74 52, 92 74, 128 76 C158 78, 194 84, 198 100 C200 108, 192 114, 172 114 L26 114 C20 114, 22 106, 22 98 Z" fill={dark} />
            <rect x="24" y="106" width="38" height="12" rx="1" fill="#181617" />
          </g>
          {/* Front shoe */}
          <path d="M20 102 C20 74, 34 54, 58 54 C80 54, 102 78, 144 82 C178 85, 224 92, 228 108 C230 118, 220 124, 194 124 L26 124 C20 124, 20 114, 20 102 Z" fill={`url(#${gid})`} />
          {/* Penny strap / laces */}
          {product.shape === 'loafer' ? (
            <path d="M108 70 L132 76 L128 96 L104 88 Z" fill="#2c0d13" opacity="0.65" />
          ) : (
            <path d="M98 70 L122 80 M106 78 L130 88" stroke="rgba(255,255,255,0.4)" strokeWidth="2.5" strokeLinecap="round" />
          )}
          {/* Glossy highlight */}
          <path d="M148 92 C176 94, 202 98, 214 106" stroke="rgba(255,255,255,0.34)" strokeWidth="5" strokeLinecap="round" fill="none" />
          {/* Stacked sole */}
          <path d="M22 120 L224 120 C224 126, 218 128, 204 128 L72 128 L72 134 L24 134 Z" fill="#151416" />
        </svg>
      );

    case 'slingback':
    case 'mule':
    case 'ballet-flat':
      return (
        <svg viewBox="0 0 260 150" className="w-full h-full drop-shadow-[0_14px_14px_rgba(20,20,22,0.16)]">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={main} />
              <stop offset="65%" stopColor={dark} />
              <stop offset="100%" stopColor="#121316" />
            </linearGradient>
          </defs>
          {/* Back shoe silhouette */}
          <g transform="translate(56, -18) scale(0.92)" opacity="0.92">
            {product.shape === 'slingback' ? (
              <>
                <path d="M52 72 C74 88, 128 106, 178 108 C206 110, 218 118, 206 122 L126 122 C96 116, 72 96, 52 72 Z" fill={dark} />
                <path d="M52 72 C34 78, 36 96, 54 100" fill="none" stroke={dark} strokeWidth="5" strokeLinecap="round" />
                <rect x="48" y="96" width="8" height="28" rx="2" fill="#141518" />
              </>
            ) : (
              <path d="M28 96 C28 74, 48 68, 72 78 C108 92, 168 96, 202 108 C214 112, 208 122, 186 122 L38 122 C28 122, 28 108, 28 96 Z" fill={dark} />
            )}
          </g>
          {/* Front shoe silhouette */}
          {product.shape === 'slingback' ? (
            <g>
              <path d="M48 78 C44 96, 48 118, 60 120 L58 134 L48 134 L46 102 C36 94, 34 76, 48 68 C68 62, 102 68, 134 86" fill="none" stroke={main} strokeWidth="5" strokeLinecap="round" />
              <path d="M46 92 C74 108, 114 120, 148 120 C184 120, 224 116, 234 122 C236 126, 224 130, 198 130 L122 130 C92 128, 68 112, 46 98 Z" fill={`url(#${gid})`} />
              <path d="M138 96 C168 102, 206 112, 228 120 L146 120 C128 114, 128 104, 138 96 Z" fill={main} />
              <path d="M148 108 C176 112, 204 116, 218 120" stroke="rgba(255,255,255,0.35)" strokeWidth="3" strokeLinecap="round" fill="none" />
            </g>
          ) : (
            <g>
              <path d="M24 104 C24 78, 46 72, 74 84 C112 98, 174 102, 214 114 C228 118, 222 128, 194 128 L34 128 C24 128, 24 114, 24 104 Z" fill={`url(#${gid})`} />
              {product.shape === 'ballet-flat' && (
                <path d="M162 104 C170 94, 180 96, 182 104 C188 96, 198 98, 192 108 Z" fill="#8b3b52" />
              )}
              <path d="M132 106 C164 110, 194 114, 208 118" stroke="rgba(255,255,255,0.35)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            </g>
          )}
        </svg>
      );

    case 'sneaker':
    default:
      return (
        <svg viewBox="0 0 260 150" className="w-full h-full drop-shadow-[0_12px_12px_rgba(20,20,22,0.12)]">
          <path d="M26 96 C26 70, 44 54, 68 54 C92 54, 118 76, 160 80 C194 84, 224 92, 226 108 L26 108 Z" fill={main} stroke="rgba(20,20,22,0.16)" strokeWidth="1.2" />
          <path d="M24 106 L228 106 L228 122 C228 126, 224 128, 216 128 L34 128 C26 128, 24 124, 24 118 Z" fill="#e6e2d8" stroke="rgba(20,20,22,0.14)" strokeWidth="1" />
          <path d="M92 68 L128 84 M102 64 L138 80 M112 60 L146 76" stroke="rgba(20,20,22,0.28)" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
  }
}
