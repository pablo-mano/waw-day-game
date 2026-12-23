// The signs on Snowflake's office at Kasprzaka 4. Turn them off with OFFICE_LOGO in index.js.
import { picture } from './kit.js';

// Snowflake's logo is a trademark of Snowflake Inc.; the outline comes from Simple Icons (CC0)
export const FLAKE = 'M7.602 12.4c.038-.151.076-.304.076-.456 0-.114-.038-.228-.038-.342-.114-.343-.304-.647-.646-.838l-4.87-2.777c-.685-.38-1.56-.152-1.94.533-.381.685-.153 1.56.532 1.94l2.701 1.56-2.701 1.56c-.685.38-.913 1.256-.533 1.94.38.685 1.256.914 1.94.533l4.832-2.777c.343-.267.571-.533.647-.876zm1.332 2.626c-.266-.038-.57.038-.837.19l-4.832 2.777c-.685.38-.913 1.256-.532 1.94.38.686 1.255.914 1.94.533l2.701-1.56v3.12c0 .8.647 1.408 1.446 1.408.799 0 1.407-.647 1.407-1.408v-5.592c0-.761-.57-1.37-1.293-1.408zm4.946-6.088c.266.038.57-.038.837-.19l4.832-2.777c.685-.38.913-1.256.532-1.94-.38-.686-1.255-.914-1.94-.533l-2.701 1.56V1.975c0-.799-.647-1.408-1.446-1.408-.799 0-1.446.609-1.446 1.408V7.53c0 .76.609 1.37 1.332 1.407zM3.265 5.97l4.832 2.777c.266.152.533.19.837.19.723-.038 1.331-.684 1.331-1.407V1.975c0-.799-.646-1.408-1.407-1.408-.799 0-1.446.647-1.446 1.408v3.12l-2.701-1.56c-.685-.38-1.56-.152-1.94.533-.419.646-.19 1.521.494 1.902zm9.093 6.011a.412.412 0 00-.114-.266l-.57-.571a.346.346 0 00-.267-.114.412.412 0 00-.266.114l-.571.57a.411.411 0 00-.114.267c0 .076.038.19.114.267l.57.57a.345.345 0 00.267.114c.076 0 .19-.038.266-.114l.571-.57a.412.412 0 00.114-.267zm1.598.533L11.94 14.53c-.039.038-.153.114-.229.114h-.608a.411.411 0 01-.267-.114L8.82 12.514a.408.408 0 01-.076-.229v-.608c0-.076.038-.19.114-.267l2.016-2.016a.41.41 0 01.267-.114h.608a.41.41 0 01.267.114l2.016 2.016a.347.347 0 01.114.267v.608c-.076.077-.114.19-.19.229zm5.593 5.44l-4.832-2.777c-.266-.152-.57-.19-.837-.152-.723.038-1.332.684-1.332 1.408v5.554c0 .8.647 1.408 1.408 1.408.799 0 1.446-.647 1.446-1.408v-3.12l2.7 1.56c.686.38 1.561.152 1.941-.533.419-.646.19-1.521-.494-1.94zm2.549-7.533l-2.701 1.56 2.7 1.56c.686.38.914 1.256.533 1.94-.38.685-1.255.913-1.94.533l-4.832-2.778a1.644 1.644 0 01-.647-.798c-.037-.153-.076-.305-.076-.457 0-.114.039-.228.039-.342.114-.343.342-.647.646-.837l4.832-2.778c.685-.38 1.56-.152 1.94.533.457.609.19 1.484-.494 1.864';
const sign = (w, h, back, text = true) => picture(w, h, (g, W, H) => {
  if (back) { g.fillStyle = back; g.fillRect(0, 0, W, H); } const s = H * (text ? .86 : .8); g.fillStyle = '#29b5e8'; g.save(); g.translate(text ? H * .1 : (W - s) / 2, (H - s) / 2); g.scale(s / 24, s / 24); g.fill(new Path2D(FLAKE)); g.restore();
  if (text) { g.font = `600 ${H * .72}px Barlow, sans-serif`; g.textBaseline = 'middle'; g.fillText('snowflake', H * 1.12, H * .5, W - H * 1.2); }
});
export const snowflakeLogo = () => ({ wide: sign(2048, 400), mark: sign(512, 512, null, false) });

// The signs on Warsaw Unit and Mennica Legacy Tower, drawn here by eye from photographs of the towers.
// The logos are trademarks of TUiR Warta S.A. and mBank S.A.
export const wartaLogo = () => picture(1660, 307, (g, W, H) => {
  g.scale(W / 332, H / 61.4); g.translate(1, 5); g.fillStyle = '#fff'; g.font = '700 100px Barlow, sans-serif';
  for (const [c, x0, x1] of [['w', 0, 72], ['a', 77, 125], ['r', 137, 170], ['a', 240, 290]]) { // each letter is stretched to the logo's wide shape
    const m = g.measureText(c), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    g.save(); g.translate(x0, 0); g.scale((x1 - x0) / w, 51 / h); g.fillText(c, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent); g.restore();
  }
  g.fill(new Path2D('M176 0H231V11H210V33Q210 40 217 40H229V51H213Q196 51 196 35V11H176Z')); g.fillStyle = '#e4003a'; g.fillRect(302, 32, 19, 19);
});
export const mbankLogo = () => picture(1600, 330, (g, W, H) => {
  g.scale(W / 800, H / 165); g.translate(-37, -92); g.fillStyle = g.strokeStyle = '#fff';
  const line = (w, d) => { g.lineWidth = w; g.stroke(new Path2D(d)); };
  g.fill(new Path2D('M47 138H92V253H59V164H47ZM262 104H313V253H278V131H262ZM512 138H545V253H512ZM559 138H605V253H572V164H559ZM710 95H743V253H710ZM743 184 786 138H827L743 226ZM762 196 788 172 828 253H790Z'));
  line(33, 'M75.5 200C75.5 168 92 151.5 115 151.5C142 151.5 155.5 168 155.5 195V253M155.5 200C155.5 168 172 151.5 195 151.5C222 151.5 235.5 168 235.5 195V253M588.5 200C588.5 168 606 151.5 630 151.5C658 151.5 672.5 168 672.5 197V253');
  line(29, 'M296 118.5H346C376 118.5 388 130 388 147C388 164 376 178 348 178H296M348 178C382 178 396 190 396 208C396 228 380 238.5 348 238.5H296'); line(31, 'M434.5 196A43.5 43.5 0 1 0 521.5 196A43.5 43.5 0 1 0 434.5 196Z');
});
