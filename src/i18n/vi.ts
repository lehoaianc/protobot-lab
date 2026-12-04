import type { TranslationDictionary } from './en';

export const vi: TranslationDictionary = {
  app: {
    name: 'ProtoBot Lab',
    tagline: 'Phòng Lab Robotics 3D-sang-2D & Lập Trình Python',
    phaseBadge: 'MakeCode Arcade • Giao diện chính thức',
  },
  nav: {
    cad: 'Xưởng Thiết Kế 3D',
    arena: 'Sân Mô Phỏng 2D',
    blocks: 'Khối lệnh',
    python: 'Python',
  },
  accessibility: {
    soundOn: 'Bật âm',
    soundOff: 'Tắt âm',
    visualFirstOn: 'Hỗ trợ thị giác',
    visualFirstOff: 'Hỗ trợ thị giác',
    visualCueNotice: 'Hỗ trợ thị giác đang bật — tín hiệu sáng thay thế âm thanh.',
    language: 'VI',
  },
  categories: {
    movement: 'Di chuyển',
    manipulator: 'Tay gắp',
    sensor: 'Cảm biến',
    logic: 'Logic',
    teleop: 'Điều khiển',
  },
  modules: {
    heading: 'Kiến Trúc Mô-đun Đã Sẵn Sàng',
    engine: 'Engine TypeScript Thuần (Lexer, Parser, AST, Tick-VM, Pre-Flight, FTC Java, Vật Lý 2D)',
    cad: 'Xưởng Thiết Kế 3D CAD & ViewCube',
    arena: 'Sân Mô Phỏng Canvas 2D, Nhiệm Vụ, Tự Do & Mini-Match',
    editor: 'Trình Soạn Thảo Song Song Khối Lệnh <-> Python, Mẫu & Telemetry',
    i18n: 'Đa Ngôn Ngữ EN/VI (Mặc Định Tiếng Anh)',
    utils: 'Âm Thanh Web Audio, Mã Hóa Blueprint URL & Tự Động Lưu',
  },
  showcase: {
    title: 'Giao diện Studio chính thức',
    subtitle:
      'Đã chốt Phương án B (MakeCode Arcade) — thử chuyển đổi EN/VI, Hỗ trợ thị giác, chọn linh kiện theo màu danh mục, khối lệnh Python và nút mô phỏng nổi 3D.',
    sectionPart: 'Linh kiện Robot',
    sectionCode: 'Khối Lệnh Python',
    sectionSim: 'Điều Khiển Mô Phỏng',
    codeThemeLight: 'Nền code sáng',
    codeThemeDark: 'Nền code tối',
    breadcrumbStudio: 'Xưởng',
    breadcrumbProject: 'Robot Khởi Đầu',
    mountedHardware: 'Linh kiện đã gắn',
    ideFileName: 'main.py',
    ideRuntime: 'ProtoBot Python VM',
    liveSpecs: 'Công dụng',
    installed: 'Đã gắn',
    selectPart: 'Chọn',
    run: 'Chạy',
    pause: 'Tạm dừng',
    step: 'Từng bước',
    reset: 'Đặt lại',
    speed: 'Tốc độ',
    tickLabel: 'Nhịp chạy',
    lineLabel: 'Dòng code',
    visualPulseLabel: 'Tín hiệu',
    activeCueExecuting: 'Đang chạy',
    activeCuePaused: 'Sẵn sàng',
    options: {
      blueprint: {
        badge: 'Phương án A',
        name: 'SPIKE Cobalt',
        subtitle: 'Studio Robotics Sống Động',
        summary:
          'Thanh tiêu đề xanh Cobalt (#1D4ED8), nền lưới bản vẽ xanh da trời (#E6F0FD), khung xanh băng (#F0F6FF), thẻ linh kiện nổi viền màu, nút Chạy xanh ngọc 3D (#10B981) và khung code xanh đậm (#1E293B).',
      },
      toybox: {
        badge: 'Đã chọn',
        name: 'MakeCode Arcade',
        subtitle: 'Xanh ngọc & Kem ấm thân thiện',
        summary:
          'Thanh tiêu đề xanh Teal (#0F766E), nền kem ấm (#F4EFE6), thanh công cụ bạc hà (#E3F4F0), thẻ linh kiện đổi màu động theo danh mục và khung code xanh ngọc sâu (#163038).',
      },
      cleanlab: {
        badge: 'Phương án C',
        name: 'Tinkercad Sky',
        subtitle: 'Studio Kỹ Thuật Sắc Nét',
        summary:
          'Thanh tiêu đề xanh Indigo-Navy (#253B80), nền xanh bản vẽ chuyển sắc (#DCEBFF → #EEF6FF) có lưới CAD trắng, khung xanh sương (#E9EFF7), viền phân loại màu và khung code sáng (#EEF2F9).',
      },
    },
    parts: {
      mecanum: {
        tabLabel: 'Bánh xe',
        name: 'Bánh xe Mecanum',
        subtitle: 'Bánh xe đa hướng con lăn 45°',
        specs: ['Đi ngang không cần quay đầu', 'Xoay chuyển linh hoạt mọi hướng'],
      },
      claw: {
        tabLabel: 'Tay gắp',
        name: 'Tay gắp Servo',
        subtitle: 'Cơ cấu kẹp hai ngàm linh hoạt',
        specs: ['Gắp vật nặng chắc chắn', 'Đóng mở kẹp mượt mà'],
      },
      lidar: {
        tabLabel: 'Cảm biến',
        name: 'Cảm biến khoảng cách',
        subtitle: 'Cảm biến tia quét phía trước',
        specs: ['Đo khoảng cách vật cản', 'Giúp robot tự tránh tường'],
      },
    },
  },
};
