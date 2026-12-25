// Genuine MediaPipe 21-Landmark Hand Topology Renderer
// Uses exact landmark coordinates extracted from data_processed/splits/test.csv

export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [9, 13], [13, 14], [14, 15], [15, 16],// Ring
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20], // Pinky & Palm
];

const FINGERTIPS = new Set([4, 8, 12, 16, 20]);

/**
 * Renders the genuine 21-point MediaPipe hand skeleton over the dataset capture photo
 * using exact image-space landmarks [x, y, z] in [0, 1].
 */
export function renderPhotoLandmarkSvg(signEntry, { showBox = false, showSkeleton = true, showIndices = false } = {}) {
  const pts = signEntry?.image_landmarks;
  if (!pts || pts.length !== 21) return '';

  const size = 360;
  const coords = pts.map(([x, y]) => [x * size, y * size]);
  const xs = coords.map((p) => p[0]);
  const ys = coords.map((p) => p[1]);
  const pad = 18;
  const bx = Math.max(4, Math.min(...xs) - pad);
  const by = Math.max(4, Math.min(...ys) - pad);
  const bw = Math.min(size - bx - 4, Math.max(...xs) - Math.min(...xs) + pad * 2);
  const bh = Math.min(size - by - 4, Math.max(...ys) - Math.min(...ys) + pad * 2);

  return `
    <svg viewBox="0 0 ${size} ${size}" class="landmark-svg-overlay" aria-hidden="true">
      ${
        showBox
          ? `
        <rect
          x="${bx.toFixed(1)}" y="${by.toFixed(1)}"
          width="${bw.toFixed(1)}" height="${bh.toFixed(1)}"
          fill="rgba(45, 168, 156, 0.08)"
          stroke="#2DA89C"
          stroke-width="1.75"
          stroke-dasharray="6 4"
        />
        <text x="${(bx + 6).toFixed(1)}" y="${Math.max(16, by - 6).toFixed(1)}" fill="#2DA89C" font-family="JetBrains Mono, monospace" font-size="11">HAND ROI · CONFIDENCE HIGH</text>
      `
          : ''
      }
      ${
        showSkeleton
          ? `
        <g stroke="#2DA89C" stroke-width="2.4" stroke-linecap="round" opacity="0.92">
          ${HAND_CONNECTIONS.map(([a, b]) => {
            const [x1, y1] = coords[a];
            const [x2, y2] = coords[b];
            return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" />`;
          }).join('')}
        </g>
        <g>
          ${coords
            .map(([x, y], idx) => {
              const isWrist = idx === 0;
              const isTip = FINGERTIPS.has(idx);
              const r = isWrist ? 5.2 : isTip ? 4.4 : 3.2;
              const fill = isWrist ? '#B86B35' : isTip ? '#F6F3EC' : '#2DA89C';
              return `
                <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="#10241D" stroke-width="1.4" />
                ${
                  showIndices && (isWrist || isTip)
                    ? `<text x="${(x + 7).toFixed(1)}" y="${(y - 6).toFixed(1)}" fill="#F6F3EC" font-family="JetBrains Mono, monospace" font-size="10.5">${idx}</text>`
                    : ''
                }
              `;
            })
            .join('')}
        </g>
      `
          : ''
      }
    </svg>
  `;
}

/**
 * Renders the genuine wrist-relative normalized 21-point skeleton onto a clean
 * Cartesian architectural grid centered around Wrist (0, 0, 0).
 */
export function renderNormalizedLandmarkSvg(signEntry, { dark = true, showAxes = true } = {}) {
  const pts = signEntry?.normalized_landmarks;
  if (!pts || pts.length !== 21) return '';

  const w = 360;
  const h = 360;

  // Compute bounding box of normalized points so hand is generously centered
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const span = Math.max(maxX - minX, maxY - minY, 0.5);
  const scale = (w * 0.68) / span;
  const cx = w / 2 - ((minX + maxX) / 2) * scale;
  const cy = h / 2 - ((minY + maxY) / 2) * scale;

  const projected = pts.map(([x, y, z]) => [cx + x * scale, cy + y * scale, z]);
  const [wx, wy] = projected[0];

  const gridStroke = dark ? 'rgba(246, 243, 236, 0.08)' : 'rgba(24, 28, 26, 0.08)';
  const axisStroke = dark ? 'rgba(246, 243, 236, 0.24)' : 'rgba(24, 28, 26, 0.22)';
  const boneStroke = dark ? '#2DA89C' : '#18756C';
  const nodeStroke = dark ? '#0C1B16' : '#FAF8F4';
  const labelFill = dark ? '#A6B7AF' : '#5B635F';

  return `
    <svg viewBox="0 0 ${w} ${h}" class="normalized-svg" role="img" aria-label="Normalized 21-point MediaPipe hand landmarks">
      ${
        showAxes
          ? `
        <g stroke="${gridStroke}" stroke-width="1">
          ${[60, 120, 180, 240, 300].map((v) => `<line x1="${v}" y1="0" x2="${v}" y2="${h}" /><line x1="0" y1="${v}" x2="${w}" y2="${v}" />`).join('')}
        </g>
        <g stroke="${axisStroke}" stroke-width="1" stroke-dasharray="3 3">
          <line x1="0" y1="${wy.toFixed(1)}" x2="${w}" y2="${wy.toFixed(1)}" />
          <line x1="${wx.toFixed(1)}" y1="0" x2="${wx.toFixed(1)}" y2="${h}" />
        </g>
        <circle cx="${wx.toFixed(1)}" cy="${wy.toFixed(1)}" r="${(scale * 0.95).toFixed(1)}" fill="none" stroke="${axisStroke}" stroke-width="1" stroke-dasharray="2 5" />
      `
          : ''
      }

      <g stroke="${boneStroke}" stroke-width="2.5" stroke-linecap="round">
        ${HAND_CONNECTIONS.map(([a, b]) => {
          const [x1, y1] = projected[a];
          const [x2, y2] = projected[b];
          return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" />`;
        }).join('')}
      </g>

      <g>
        ${projected
          .map(([x, y], idx) => {
            const isWrist = idx === 0;
            const isTip = FINGERTIPS.has(idx);
            const r = isWrist ? 5.5 : isTip ? 4.5 : 3.2;
            const fill = isWrist ? '#B86B35' : isTip ? (dark ? '#F6F3EC' : '#10241D') : boneStroke;
            return `
              <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="${nodeStroke}" stroke-width="1.4" />
              ${
                isWrist
                  ? `<text x="${(x + 9).toFixed(1)}" y="${(y + 4).toFixed(1)}" fill="#B86B35" font-family="JetBrains Mono, monospace" font-size="10">0 (0,0,0)</text>`
                  : isTip
                  ? `<text x="${(x + 7).toFixed(1)}" y="${(y - 6).toFixed(1)}" fill="${labelFill}" font-family="JetBrains Mono, monospace" font-size="10">${idx}</text>`
                  : ''
              }
            `;
          })
          .join('')}
      </g>
    </svg>
  `;
}
