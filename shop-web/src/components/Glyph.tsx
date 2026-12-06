// راهنمای فایل: آیکن‌های فروشگاه — آینهٔ دقیق Components/Shared/Glyph.razor.
// همان مسیرهای SVG، همان ضخامت خط. هر تغییری باید در هر دو فایل اجرا شود.

const PATHS: Record<string, string> = {
  // رابط کاربری
  search: "<circle cx='10.5' cy='10.5' r='6.5'/><path d='M15.3 15.3 20.5 20.5'/>",
  cart: "<circle cx='9' cy='20' r='1.4'/><circle cx='18' cy='20' r='1.4'/><path d='M2.5 3.5h2.7l2.6 11h10.5l2.2-8H6.4'/>",
  check: "<path d='M4.5 12.5 9.5 17.5 19.5 6.5'/>",
  plus: "<path d='M12 5v14M5 12h14'/>",
  minus: "<path d='M5 12h14'/>",
  close: "<path d='M6 6 18 18M18 6 6 18'/>",
  star: "<path d='M12 3.6l2.6 5.3 5.9.9-4.3 4.2 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z'/>",
  chevron: "<path d='M9 5l7 7-7 7'/>",
  truck: "<path d='M2.5 6.5h11v10h-11z'/><path d='M13.5 10.5h4l4 3.5v2.5h-8'/><circle cx='6.5' cy='18.5' r='1.8'/><circle cx='17.5' cy='18.5' r='1.8'/>",
  // دسته‌ها
  device: "<rect x='6' y='2.5' width='12' height='19' rx='2.5'/><path d='M10.5 18.5h3'/>",
  home: "<path d='M3.5 10.5 12 3.5l8.5 7'/><path d='M5.5 9.5v10h13v-10'/><path d='M9.5 19.5v-5h5v5'/>",
  shirt: "<path d='M8 3.5 4 6l2 4 2-1v10.5h8V9l2 1 2-4-4-2.5'/><path d='M8 3.5c0 2 1.8 3 4 3s4-1 4-3'/>",
  percent: "<path d='M6.5 17.5 17.5 6.5'/><circle cx='7.5' cy='7.5' r='2.6'/><circle cx='16.5' cy='16.5' r='2.6'/>",
  flame: "<path d='M12 21c3.9 0 6.5-2.6 6.5-6 0-4.5-4-6.5-4.2-11-2.6 1.6-4.6 4-4.6 6.4 0 1.2.4 2 .4 2S9 11 8.2 8.6C6.6 10 5.5 12 5.5 15c0 3.4 2.6 6 6.5 6z'/><path d='M12 18.2c1.5 0 2.5-1 2.5-2.4 0-1.7-1.6-2.5-1.7-4.2-1 .6-1.8 1.6-1.8 2.5 0 .5.2.8.2.8s-1.5-.4-1.8-1.4c-.6.6-1 1.5-1 2.3 0 1.4 1 2.4 2.6 2.4z'/>",
  sparkle: "<path d='M12 3.5l1.8 4.7 4.7 1.8-4.7 1.8L12 16.5l-1.8-4.7L5.5 10l4.7-1.8z'/><path d='M18.5 15.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z'/>",
  ball: "<circle cx='12' cy='12' r='8.5'/><path d='M12 3.5v17M3.5 12h17M6.2 6.2c3 2.2 8.6 2.2 11.6 0M6.2 17.8c3-2.2 8.6-2.2 11.6 0'/>",
  pen: "<path d='M4 20l1-4.5L16 4.5a2.1 2.1 0 0 1 3 3L8 18.5z'/><path d='M14.5 6 18 9.5'/>",
  // محصولات
  headphone: "<path d='M4.5 14v-2a7.5 7.5 0 0 1 15 0v2'/><rect x='2.5' y='13.5' width='4' height='7' rx='2'/><rect x='17.5' y='13.5' width='4' height='7' rx='2'/>",
  watch: "<rect x='6.5' y='6.5' width='11' height='11' rx='3'/><path d='M9 6.5 9.6 3h4.8L15 6.5M9 17.5 9.6 21h4.8l.6-3.5'/><path d='M12 10v2.5l1.8 1'/>",
  laptop: "<rect x='4.5' y='5' width='15' height='10' rx='1.5'/><path d='M2.5 18.5h19'/>",
  phone: "<rect x='7' y='2.5' width='10' height='19' rx='2.5'/><path d='M10.5 18.5h3'/>",
  lamp: "<path d='M12 3.5 8 11h8z'/><path d='M12 11v7'/><path d='M8.5 20.5h7'/>",
  pot: "<path d='M4.5 9h15l-1.6 9.5a2 2 0 0 1-2 1.6H8.1a2 2 0 0 1-2-1.6z'/><path d='M3 9h18M9.5 5.5c0-1.2 1-2 2.5-2s2.5.8 2.5 2'/>",
  coffee: "<path d='M4.5 8h12v6.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5z'/><path d='M16.5 9.5h1.8a2.6 2.6 0 0 1 0 5.2h-1.8'/><path d='M7 3.5v2M11 3.5v2M15 3.5v2'/>",
  pillow: "<rect x='3.5' y='6.5' width='17' height='11' rx='5'/><path d='M6.5 9.5c1.4 1.6 1.4 6.4 0 8M17.5 9.5c-1.4 1.6-1.4 6.4 0 8'/>",
  jacket: "<path d='M9 3.5 5 5.5 3.5 10l2.5 1 1-2v10.5h10V9l1 2 2.5-1L19 5.5l-4-2'/><path d='M9 3.5h6M12 3.5v16'/>",
  shoe: "<path d='M3 16.5h14.5c2 0 3.5-1 3.5-2.5 0-1.2-.9-2-2.2-2.3l-4.3-1.2-2.3-3H9.5l.5 3.5-7 .5z'/><path d='M3 16.5v2h18v-2'/>",
  bag: "<path d='M5 8h14l-1.2 11.5a2 2 0 0 1-2 1.5H8.2a2 2 0 0 1-2-1.5z'/><path d='M8.5 8V6a3.5 3.5 0 0 1 7 0v2'/>",
  scarf: "<path d='M7 3.5h10v5a3 3 0 0 0 1.5 2.6L12 20.5 5.5 11A3 3 0 0 0 7 8.5z'/><path d='M8.5 8.5h7'/>",
  drop: "<path d='M12 3.5c3 4 6 6.6 6 10a6 6 0 0 1-12 0c0-3.4 3-6 6-10z'/>",
  brush: "<path d='M14.5 3.5 20.5 9.5 11 19a4 4 0 0 1-5.7 0l-2.3-2.3a4 4 0 0 1 0-5.7z'/><path d='M8 6.5 17.5 16'/>",
  heart: "<path d='M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z'/>",
  dumbbell: "<path d='M6.5 8v8M3.5 10v4M17.5 8v8M20.5 10v4M6.5 12h11'/>",
  backpack: "<path d='M6 9.5a6 6 0 0 1 12 0V20H6z'/><path d='M9 9.5V7a3 3 0 0 1 6 0v2.5'/><path d='M9 14h6v6H9z'/>",
  mat: "<rect x='3.5' y='7' width='17' height='10' rx='4'/><path d='M7 10.5v3M17 10.5v3'/>",
  book: "<path d='M5 4.5h11.5a2.5 2.5 0 0 1 2.5 2.5v12.5H7.5A2.5 2.5 0 0 1 5 17z'/><path d='M5 17a2.5 2.5 0 0 1 2.5-2.5H19'/><path d='M8.5 8h7'/>",
  printer: "<path d='M7 8V3.5h10V8'/><rect x='3.5' y='8' width='17' height='8' rx='2'/><path d='M7 13h10v7.5H7z'/>",
  desk: "<path d='M3 9.5h18'/><path d='M5.5 9.5v10M18.5 9.5v10'/><path d='M8 9.5V5h8v4.5'/>",
  user: "<circle cx='12' cy='8' r='4'/><path d='M4.5 20.5a7.5 7.5 0 0 1 15 0'/>",
  box: "<path d='M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z'/><path d='M4 7.5 12 12l8-4.5M12 12v9'/>",
  grid: "<rect x='3.5' y='3.5' width='7' height='7' rx='1.5'/><rect x='13.5' y='3.5' width='7' height='7' rx='1.5'/><rect x='3.5' y='13.5' width='7' height='7' rx='1.5'/><rect x='13.5' y='13.5' width='7' height='7' rx='1.5'/>",
  tag: "<path d='M4 4.5h7l8.5 8.5-6.5 6.5L4.5 11z'/><circle cx='8' cy='8' r='1.4' fill='currentColor'/>",
  sliders: "<path d='M4 7h10M18 7h2M4 17h2M10 17h10'/><circle cx='16' cy='7' r='2'/><circle cx='8' cy='17' r='2'/>",
  shield: "<path d='M12 3.5 5 6v6c0 4.4 3 7.6 7 8.5 4-.9 7-4.1 7-8.5V6z'/><path d='M9 12l2 2 4-4'/>",
  clock: "<circle cx='12' cy='12' r='8.5'/><path d='M12 7v5.5l3.5 2'/>",
  pin: "<path d='M12 21s6-6.2 6-11a6 6 0 0 0-12 0c0 4.8 6 11 6 11z'/><circle cx='12' cy='10' r='2.2'/>",
  edit: "<path d='M4 20l1-4.5L16 4.5a2.1 2.1 0 0 1 3 3L8 18.5z'/><path d='M14.5 6 18 9.5'/>",
  compare: "<path d='M9.5 4.5h5M12 4.5v5'/><path d='M6 9.5h12'/><path d='M6 9.5 3 15h6z'/><path d='M18 9.5 15 15h6z'/><path d='M12 9.5v10'/>",
  "heart-fill": "<path d='M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z' fill='currentColor'/>",
};

export function Glyph({
  name,
  strokeWidth = 1.6,
  className = "",
}: {
  name: string;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      className={`glyph ${className}`.trim()}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: PATHS[name] ?? PATHS.box }}
    />
  );
}
