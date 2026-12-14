/**
 * Every word about Kunal lives here. Source of truth: the detailed resume (Dec 2026).
 * The phone number on the resume is deliberately not published.
 */

export const person = {
  name: 'Kunal Zambare',
  first: 'Kunal',
  last: 'Zambare',
  designation: 'AI/ML Engineer — Computer Vision, Reinforcement Learning and Deep Learning',
  role: 'Project Research Engineer',
  org: 'FedEx ALFA, IIT Bombay',
  location: 'Mumbai, India',
  intro:
    'I build AI that sees, learns and acts. My work spans computer vision, reinforcement learning and deep learning: annotating data, training and benchmarking models, then optimising them for real-time inference and deployment across live systems and edge devices.',
  email: 'kunalzambare972@gmail.com',
  github: 'https://github.com/kunalzambare972',
  linkedin: 'https://www.linkedin.com/in/kunalzambare972/',
};

/** Credit for the design direction. Name as given in the studio's own imprint. */
export const inspiration = {
  artist: 'Almir Hrnic',
  studio: 'Eightythree Design, Cologne',
  href: 'https://www.eightythree-design.de/',
};

/** Played through YouTube's embedded player when the music button is pressed. Rights belong to their owners. */
export const music = {
  id: '6XpU86QsZj0',
  title: "Marvel's Spider-Man (PS4) — Main Theme",
  href: 'https://www.youtube.com/watch?v=6XpU86QsZj0',
  credit:
    "Music from Marvel's Spider-Man (PS4), composed by John Paesano; developed by Insomniac Games, published by Sony Interactive Entertainment. Video by Evan Filarca on YouTube. All rights belong to their owners.",
};

export const siteDescription = `${person.name} — AI/ML engineer building computer vision and reinforcement learning systems. Based in ${person.location}.`;

/** The invented city. Order is the order of the ride. */
export const stations = [
  { id: 'origin', name: 'Origin Halo', section: 'Opening', accent: '#ff6b45' },
  { id: 'about', name: 'Helix Span', section: 'About', accent: '#ffb52e' },
  { id: 'projects', name: 'Stack Foundry', section: 'Projects', accent: '#d2ee5a' },
  { id: 'experience', name: 'Orbit Works', section: 'Experience', accent: '#55e0c4' },
  { id: 'skills', name: 'Switch Gardens', section: 'Skills', accent: '#6fc3ff' },
  { id: 'education', name: 'Archive Spire', section: 'Education', accent: '#ff92bd' },
  { id: 'contact', name: 'Beacon Reach', section: 'Contact', accent: '#ff6b45' },
] as const;

export const about = {
  statement: ['I build AI that', 'holds up', 'in the real world: it sees, learns and decides.'],
  paragraphs: [
    'I hold a Bachelor of Engineering in Electronics and Computer Science from the University of Mumbai (SIES Graduate School of Technology). I began research at IIT Bombay as an undergraduate, first in the Systems and Control department on a spherical robot under Prof. Leena Vachhani. I then moved to the IEOR department, working on real-time, high-throughput detection of tiny defects in small objects on a conveyor belt under Prof. P. Balamurugan, and now I work on the FedEx ALFA project.',
    'My work focuses on machine learning and deep learning for perception and decision-making: detecting and segmenting objects, learning planning policies with reinforcement learning, and delivering models that meet real-time constraints on live systems and edge devices.',
  ],
  background:
    'For nearly three years of my engineering degree I was part of the IEEE SIESGST Student Chapter, rising from Design Volunteer to Design Head and then Design Mentor. I led video editing, social media creatives and event branding, helped organise and run multiple events with college and chapter leadership, and mentored juniors, including a hands-on Photoshop workshop. It built my teamwork and leadership, and the creative side still shows in the interfaces I build.',
  expertise: ['Computer vision', 'Reinforcement learning for planning', 'Deep learning & model optimisation'],
  pullQuote: 'A model is finished when it runs where the work happens.',
};

export type Project = {
  slug: string;
  title: string;
  short: string;
  kind: string;
  accent: string;
  summary: string;
  problem: string;
  contribution: string[];
  stack: string[];
  metrics: { value: string; label: string }[];
  pipeline: { step: string; detail: string }[];
  links: { label: string; href: string }[];
  media: { type: 'video' | 'image'; src: string; poster?: string; caption: string }[];
  visual: 'cargo' | 'inspection' | 'signal' | 'sphere' | 'search' | 'invoice' | 'follow';
};

export const projects: Project[] = [
  {
    slug: 'air-cargo-loading',
    title: 'Destination-Aware 3D Packing of Air Cargo',
    short: 'Air cargo',
    kind: 'Research work · FedEx ALFA, IIT Bombay · Mar 2026 – Present',
    accent: '#55e0c4',
    summary:
      'Automated load planning for air cargo freighters: which cargo flies, how it is packed onto pallets and where each pallet stands, across a route with intermediate stops.',
    problem:
      'A plan must respect curved-fuselage height, single-door access, stability, weight and centre-of-gravity limits on the main deck, while getting as much volume on board as it can.',
    contribution: [
      'Developed a transformer-based PPO policy that scores item placements over empty-space pallet representations, with action masks for placement and centre-of-gravity feasibility.',
      'Trained it with masked PPO over a 10-million-step run, with behaviour cloning and DAgger in the training toolkit.',
      'Implemented online lookahead and offline whole-manifest planners as baselines across five freighter types.',
      'Built a Unity 3D visualiser with a Python bridge, violation warnings, plan editing with live centre-of-gravity impact and a local LLM (Ollama) assistant.',
      'The project includes a seeded instance generator, a geometry and balance simulator and an independent checker that verifies every plan.',
    ],
    stack: ['Python', 'PPO', 'Reinforcement Learning', 'Transformers', 'Unity 3D', 'Ollama'],
    metrics: [
      { value: '73.6%', label: 'volume utilisation on 50 unseen instances (offline baseline 72.7%)' },
      { value: '≈2×', label: 'faster planning than the offline baseline' },
      { value: '400+', label: 'automated tests, with seeded and reproducible runs' },
    ],
    pipeline: [
      { step: 'Generate', detail: 'Seeded instances' },
      { step: 'Plan', detail: 'Online, offline, RL' },
      { step: 'Simulate', detail: 'Geometry and balance' },
      { step: 'Check', detail: 'Independent verifier' },
      { step: 'Compare', detail: 'Utilisation, deferrals, balance' },
      { step: 'Visualise', detail: 'Unity 3D' },
    ],
    links: [],
    media: [],
    visual: 'cargo',
  },
  {
    slug: 'visual-inspection',
    title: 'Real-Time Inspection of Pharma Pills',
    short: 'Pill inspection',
    kind: 'Research work · IIT Bombay, IEOR · Prof. P. Balamurugan',
    accent: '#d2ee5a',
    summary:
      'Detects defects in pharmaceutical pills while they move on a conveyor belt, from PLC-triggered cameras to accept or reject signals and a live dashboard.',
    problem:
      'Defects have to be caught while products are still moving, across pills that differ widely in shape, size and texture, within real-time industrial limits.',
    contribution: [
      'Designed a multi-threaded C++ application with separate acquisition, inference, result and image-saving threads connected by thread-safe queues.',
      'Converted PyTorch models to ONNX for C++ inference with ONNX Runtime, ran GPU inference with TensorRT and sent accept or reject results back to the PLC.',
      'Built the data loop: a custom Flask YOLO annotation tool, dataset cleaning and versioning, and a YOLOv8 defect detector.',
      'Benchmarked lightweight Segment Anything models and selected MobileSAM.',
      'Built a Flask and Jinja2 dashboard with role-based access, camera setup, auto-annotation, threshold tuning, retraining, deployment and live statistics.',
    ],
    stack: ['C++', 'Python', 'PyTorch', 'ONNX Runtime', 'TensorRT', 'Spinnaker SDK', 'libplctag (PLC)', 'YOLOv8', 'MobileSAM', 'Flask', 'Jinja2'],
    metrics: [
      { value: '0.67', label: 'mAP, YOLOv8 defect detector' },
      { value: '5×', label: 'faster capture with the C++ and ONNX Runtime pipeline' },
      { value: '≈40%', label: 'faster inference with MobileSAM, at 120–150 ms' },
    ],
    pipeline: [
      { step: 'Trigger', detail: 'PLC signal' },
      { step: 'Capture', detail: 'FLIR multi-camera' },
      { step: 'Infer', detail: 'ONNX Runtime, TensorRT' },
      { step: 'Decide', detail: 'Accept or reject to PLC' },
      { step: 'Review', detail: 'Flask dashboard' },
      { step: 'Retrain', detail: 'Annotate, train, deploy' },
    ],
    links: [{ label: 'Related repository: YOLO annotation tool', href: 'https://github.com/kunalzambare972/yolo-based-annotation-tool' }],
    media: [],
    visual: 'inspection',
  },
  {
    slug: 'pipeline-inspection',
    title: 'Pipeline Inspection Data Acquisition',
    short: 'Pipeline',
    kind: 'Research work · IIT Bombay, Systems and Control · Aug – Dec 2024',
    accent: '#6fc3ff',
    summary: 'Software that turns a pipeline inspection robot’s sensor readings into metal loss measurements for Indian Oil Corporation.',
    problem:
      'The robot produces large sensor datasets. Metal loss has to be found and measured from peaks in those signals, then reported in a form stakeholders can use.',
    contribution: [
      'Developed Python peak detection and metal loss calculation from the sensor signals.',
      'Wrote scripts to process large sensor datasets.',
      'Automated structured Excel reports and built interactive visualisations for stakeholders.',
    ],
    stack: ['Python', 'Sensor Data', 'Data Pipelines'],
    metrics: [
      { value: 'Peaks', label: 'detected in sensor signals and converted to metal loss' },
      { value: 'Excel', label: 'structured reports generated automatically' },
    ],
    pipeline: [
      { step: 'Sense', detail: 'Robot sensor readings' },
      { step: 'Detect', detail: 'Signal peaks, Python' },
      { step: 'Measure', detail: 'Metal loss' },
      { step: 'Report', detail: 'Automated Excel' },
      { step: 'Explore', detail: 'Interactive visualisations' },
    ],
    links: [],
    media: [],
    visual: 'signal',
  },
  {
    slug: 'spherical-robot',
    title: 'Spherical Robot',
    short: 'Sphere bot',
    kind: 'Research project · IIT Bombay, Systems and Control',
    accent: '#c9b8ff',
    summary:
      'A ball-shaped robot that perceives its surroundings on board: quantised object detection on a Raspberry Pi, stabilised with IMU feedback.',
    problem:
      'A rolling robot has little room, power or compute, yet needs to detect objects, navigate toward decisions and keep itself stable in real time.',
    contribution: [
      'Deployed a quantised YOLOv8-nano model with TensorFlow Lite for onboard inference on a Raspberry Pi.',
      'Designed a real-time pipeline for detection-driven navigation, fusing visual feedback with IMU data for closed-loop stabilisation.',
      'Calibrated and characterised the BNO055 IMU to improve measurement accuracy and motion consistency.',
      'Designed iterative CAD enclosures in Fusion 360 with integrated power management for plug-and-play deployment.',
      'Built a Flask monitoring service with REST APIs for live video and telemetry.',
      'Assembled and validated the prototype: 3D-printed parts, PCB soldering and sensor integration.',
    ],
    stack: ['Python', 'YOLOv8-nano', 'TensorFlow Lite', 'Raspberry Pi', 'BNO055 IMU', 'Flask', 'REST APIs', 'Fusion 360'],
    metrics: [
      { value: '110–150', label: 'ms onboard inference per frame' },
      { value: 'BNO055', label: 'IMU calibrated and characterised' },
    ],
    pipeline: [
      { step: 'See', detail: 'Onboard camera' },
      { step: 'Detect', detail: 'YOLOv8-nano, TFLite' },
      { step: 'Fuse', detail: 'Vision + IMU' },
      { step: 'Steer', detail: 'Navigation decision' },
      { step: 'Stabilise', detail: 'Closed loop' },
      { step: 'Report', detail: 'Flask video + telemetry' },
    ],
    links: [
      { label: 'Hardware repository', href: 'https://github.com/kunalzambare972/spherical_bot' },
      { label: 'Control software repository', href: 'https://github.com/kunalzambare972/sp-bot' },
    ],
    media: [
      { type: 'video', src: '/media/spherical/forward-motion-3.mp4', caption: 'The prototype rolling forward on the lab floor.' },
      { type: 'image', src: '/media/spherical/picam-opencv.png', caption: 'Live camera stream with an OpenCV direction overlay.' },
      { type: 'video', src: '/media/spherical/forward-motion-1.mp4', caption: 'Driving the robot from a phone.' },
      { type: 'image', src: '/media/spherical/picamera-view.jpg', caption: 'Raw view from the onboard fisheye camera.' },
      { type: 'video', src: '/media/spherical/forward-motion-2.mp4', caption: 'Another forward motion run.' },
      { type: 'image', src: '/media/spherical/rpy-updated-2.png', caption: 'Logged roll, pitch and yaw from the IMU.' },
    ],
    visual: 'sphere',
  },
  {
    slug: 'paper-search',
    title: 'Research Paper Search Tool',
    short: 'Paper search',
    kind: 'Self project',
    accent: '#ff6b45',
    summary: 'Natural-language search over research papers: semantic retrieval across more than a million embeddings, refined by an LLM.',
    problem:
      'Papers sit on conference sites with different page structures, and keyword search misses what a reader actually means.',
    contribution: [
      'Scraped 50,000+ papers from 8 conferences with BeautifulSoup, handling varied HTML page structures.',
      'Built semantic search with Hugging Face models, FAISS and retrieval-augmented generation (RAG).',
      'Built a Flask app that refines FAISS results with an LLM for natural-language paper search.',
    ],
    stack: ['Python', 'BeautifulSoup', 'Hugging Face', 'FAISS', 'RAG', 'Flask'],
    metrics: [
      { value: '50,000+', label: 'papers from 8 conferences' },
      { value: '<2 s', label: 'per query, ranking 1M+ embeddings' },
      { value: '100+', label: 'users' },
    ],
    pipeline: [
      { step: 'Scrape', detail: 'BeautifulSoup' },
      { step: 'Embed', detail: 'Hugging Face models' },
      { step: 'Index', detail: 'FAISS' },
      { step: 'Retrieve', detail: 'RAG' },
      { step: 'Refine', detail: 'LLM' },
      { step: 'Serve', detail: 'Flask app' },
    ],
    links: [],
    media: [],
    visual: 'search',
  },
  {
    slug: 'invoice-intelligence',
    title: 'Invoice Document Intelligence Engine',
    short: 'Invoices',
    kind: 'Self project',
    accent: '#ffb52e',
    summary:
      'A layout-aware document AI pipeline that turns PDF bills of many different formats into structured, machine-readable financial fields.',
    problem:
      'Every vendor lays out an invoice differently, so fixed templates break. Fields have to be found by meaning and position, including inside tables, on formats not seen before.',
    contribution: [
      'Combined deep OCR with structural document analysis using PaddleOCR PP-Structure and table-aware vision models.',
      'Reconstructed text spatially and ran GPU-accelerated inference.',
      'Normalised results with rule-guided NLP and probabilistic field matching in Python to produce structured output.',
      'Accepts PDFs, scanned images, folder trees and ZIP archives, with a Flask review interface and a command-line tool for batch processing.',
    ],
    stack: ['Python', 'PaddleOCR PP-Structure', 'OCR', 'NLP', 'Flask', 'GPU inference'],
    metrics: [{ value: 'PDF → data', label: 'structured fields across unseen invoice formats' }],
    pipeline: [
      { step: 'Ingest', detail: 'PDF, image or ZIP' },
      { step: 'Read', detail: 'PP-Structure OCR' },
      { step: 'Rebuild', detail: 'Spatial text layout' },
      { step: 'Normalise', detail: 'Rule-guided NLP' },
      { step: 'Match', detail: 'Probabilistic fields' },
      { step: 'Review', detail: 'Flask or command line' },
    ],
    links: [],
    media: [],
    visual: 'invoice',
  },
  {
    slug: 'luggage-carrier',
    title: 'Human-Following Luggage Carrier',
    short: 'Follow cart',
    kind: 'Self project',
    accent: '#ff92bd',
    summary:
      'An autonomous carrier that recognises a person from behind and follows them, steering from the way their bounding box moves.',
    problem:
      'To follow someone, a cart must keep recognising their back profile and turn what the camera sees into motion, using only a Raspberry Pi.',
    contribution: [
      'Used EfficientDet-D0 in TensorFlow for real-time back-profile detection.',
      'Implemented OpenCV visual servoing that converts bounding-box dynamics into motion decisions.',
      'Deployed an optimised Python inference pipeline on a Raspberry Pi.',
      'Built a lightweight Flask interface for live control, mode switching and evaluation.',
    ],
    stack: ['Python', 'TensorFlow', 'EfficientDet-D0', 'OpenCV', 'Raspberry Pi', 'Flask'],
    metrics: [{ value: 'D0', label: 'EfficientDet running on a Raspberry Pi' }],
    pipeline: [
      { step: 'See', detail: 'Pi camera' },
      { step: 'Detect', detail: 'Back profile, EfficientDet' },
      { step: 'Track', detail: 'Box position and size' },
      { step: 'Decide', detail: 'Visual servoing' },
      { step: 'Drive', detail: 'Motion command' },
      { step: 'Control', detail: 'Flask interface' },
    ],
    links: [{ label: 'Source repository', href: 'https://github.com/kunalzambare972/human-following-luggage-carrier' }],
    media: [],
    visual: 'follow',
  },
];

export const experience = [
  {
    company: 'FedEx ALFA, IIT Bombay',
    role: 'Project Research Engineer',
    period: 'Mar 2026 — Present',
    place: 'Mumbai, IN',
    headline: 'Reinforcement learning for air cargo loading',
    points: [
      'Developed a transformer-based PPO reinforcement learning policy for constrained air cargo loading, with action masks for placement and centre-of-gravity feasibility.',
      'On 50 unseen instances it reached 73.6% volume utilisation against 72.7% for the offline baseline, planned about 2× faster and produced a legal plan every time.',
      'Implemented offline (whole-manifest) and online (lookahead) planners for pallet allocation, 3D packing, aircraft position assignment and balancing across five freighter types.',
      'Trained with masked PPO over a 10-million-step run, with behaviour cloning and DAgger in the toolkit, and compared planners on held-out instances.',
      'Built a Unity 3D visualiser with a Python bridge, violation warnings, plan editing with live centre-of-gravity impact and a local LLM (Ollama) assistant.',
    ],
    stack: ['Reinforcement Learning', 'PPO', 'Transformers', 'Python', 'Unity 3D', 'Ollama'],
  },
  {
    company: 'IIT Bombay · IEOR Department',
    role: 'Project Research Assistant',
    period: 'Jan 2025 — Feb 2026',
    place: 'Mumbai, IN',
    guide: 'Prof. P. Balamurugan',
    headline: 'Real-time inspection on manufacturing lines',
    points: [
      'Built PLC-triggered multi-camera acquisition with the FLIR Spinnaker SDK to inspect pills on high-speed lines, sending accept or reject results back to the PLC.',
      'Converted PyTorch models to ONNX for a multi-threaded C++ pipeline (ONNX Runtime, TensorRT), enabling 5× faster capture.',
      'Built a YOLO annotation tool and the data workflow around it, and trained a YOLOv8 defect detector to 0.67 mAP.',
      'Selected MobileSAM after benchmarking: about 40% faster inference, at 120–150 ms.',
      'Built a role-based Flask dashboard for annotation, camera setup, retraining, deployment and live statistics.',
    ],
    stack: ['C++', 'Python', 'PyTorch', 'ONNX Runtime', 'TensorRT', 'Spinnaker SDK', 'libplctag (PLC)', 'YOLOv8', 'MobileSAM', 'Flask'],
  },
  {
    company: 'IIT Bombay · Systems and Control Department',
    role: 'Project Research Trainee',
    period: 'Jun 2024 — Dec 2024',
    place: 'Mumbai, IN',
    guide: 'Prof. Leena Vachhani',
    headline: 'Edge vision and pipeline inspection',
    points: [
      'Deployed a quantised YOLOv8-nano on a Raspberry Pi with TensorFlow Lite at 110–150 ms per frame.',
      'Built a Flask monitoring service with REST APIs for live video and telemetry.',
      'Designed Fusion 360 enclosures with power management, then 3D-printed, soldered and integrated the prototype.',
      'Developed Python peak detection and metal loss calculation for a pipeline inspection robot (Indian Oil Corporation), with automated reports.',
    ],
    stack: ['Python', 'TensorFlow Lite', 'Raspberry Pi', 'Flask', 'Fusion 360', 'Sensor Data'],
  },
  {
    company: 'IIT Bombay · Systems and Control Department',
    role: 'Research Intern (Hybrid)',
    period: 'Dec 2022 — Apr 2024',
    place: 'Mumbai, IN',
    guide: 'Prof. Leena Vachhani',
    headline: 'Research websites and robot sensing',
    points: [
      'Built full-stack websites for research labs and faculty portfolios with structured dynamic content.',
      'Researched and documented the in-house small spherical robot; calibrated and characterised its BNO055 IMU.',
      'Worked on hardware-software integration: PCB assembly, sensor interfacing and system debugging.',
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MariaDB', 'BNO055'],
  },
];

export const skills = [
  { line: 'Languages', accent: '#ff6b45', items: ['C++', 'Python', 'SQL', 'JavaScript', 'PHP'] },
  { line: 'Frontend', accent: '#ffb52e', items: ['HTML', 'CSS', 'JavaScript', 'Jinja2'] },
  { line: 'Backend', accent: '#d2ee5a', items: ['Flask', 'FastAPI', 'PHP', 'REST APIs'] },
  {
    line: 'AI & machine learning',
    accent: '#55e0c4',
    items: ['Deep Learning', 'Reinforcement Learning', 'RAG', 'Model Optimization', 'Edge Deployment', 'PyTorch', 'TensorFlow', 'Hugging Face', 'Scikit-learn', 'NumPy', 'Pandas'],
  },
  {
    line: 'Computer vision',
    accent: '#6fc3ff',
    items: ['OpenCV', 'YOLOv8', 'EfficientDet-D0', 'MobileSAM', 'PaddleOCR PP-Structure'],
  },
  { line: 'Data', accent: '#ff92bd', items: ['Data Pipelines', 'Annotation', 'Quality Checks', 'Dataset Versioning', 'Sensor Data'] },
  { line: 'Databases & search', accent: '#c9b8ff', items: ['SQL', 'MariaDB', 'FAISS'] },
  {
    line: 'Systems & tools',
    accent: '#ff6b45',
    items: ['Docker', 'Git', 'Linux', 'ONNX Runtime', 'TensorFlow Lite', 'TensorRT', 'CUDA', 'Spinnaker SDK', 'libplctag (PLC)', 'Unity 3D'],
  },
  { line: 'Embedded & hardware', accent: '#efe9dc', items: ['Raspberry Pi', 'ESP32', 'STM32', 'Fusion 360'] },
];

export const education = {
  degree: 'Bachelor of Engineering',
  field: 'Electronics and Computer Science',
  school: 'University of Mumbai (SIES Graduate School of Technology)',
  period: '2020 — 2024',
  score: '7.8',
  scale: '10.0',
};

export const leadership = {
  org: 'IEEE SIESGST',
  summary:
    'Led video editing, social media creatives and event branding, helped organise and run chapter events, and mentored juniors, including a hands-on Photoshop workshop.',
  roles: [
    { role: 'Design Volunteer', period: 'Jul 2021 — Feb 2022' },
    { role: 'Design Head', period: 'Mar 2022 — Jan 2023' },
    { role: 'Design Mentor', period: 'Feb 2023 — Feb 2024' },
  ],
};
