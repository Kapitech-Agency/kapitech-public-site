import PublicPageHero from '../components/ui/PublicPageHero';
import { motion } from 'motion/react';
import { ArrowUpRight, Globe, Code2, Palette, MapPin, Cloud, Server } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/LanguageContext';

export const About = () => {
  const { t, language } = useLanguage();

  const valuesEn = [
    {
      title: "Functional & Purposeful Design",
      icon: <Palette size={24} />,
      desc: "We prioritize usability, intuitive information hierarchy, and clean aesthetics. Every screen element is designed to serve a concrete user need rather than superficial decoration."
    },
    {
      title: "Modern & Scalable Engineering",
      icon: <Code2 size={24} />,
      desc: "Built on modern frameworks like React, Next.js, and TypeScript, our web products and digital systems emphasize high speed, robust security, and maintainability."
    },
    {
      title: "Direct & Transparent Partnership",
      icon: <Globe size={24} />,
      desc: "We work directly with founders and product teams. No bureaucratic layers or hidden overhead—just clear communication and accountable milestones."
    }
  ];

  const valuesId = [
    {
      title: "Desain Fungsional & Bertujuan",
      icon: <Palette size={24} />,
      desc: "Kami memprioritaskan kemudahan penggunaan, hierarki informasi yang intuitif, dan estetika bersih. Setiap elemen antarmuka dirancang untuk menjawab kebutuhan nyata pengguna."
    },
    {
      title: "Rekayasa Modern & Skalabel",
      icon: <Code2 size={24} />,
      desc: "Dibangun di atas framework terdepan seperti React, Next.js, dan TypeScript, produk web dan sistem digital kami menekankan kecepatan tinggi, keamanan teruji, dan kemudahan pemeliharaan."
    },
    {
      title: "Kemitraan Langsung & Transparan",
      icon: <Globe size={24} />,
      desc: "Kami berkolaborasi langsung dengan founder dan tim produk. Tanpa birokrasi berbelit atau biaya tersembunyi—hanya komunikasi terbuka dan pencapaian milestone yang bertanggung jawab."
    }
  ];

  const values = language === 'id' ? valuesId : valuesEn;

  const journeyEn = [
    { 
      year: "2021", 
      title: "Agency Inception", 
      desc: "Founded as a specialized digital studio by Fikri Nurlete and Reynaldo Fransiskus Anakotta, delivering custom web products and brand identities." 
    },
    { 
      year: "2022", 
      title: "Engineering Expansion", 
      desc: "Expanded into full-stack web application development and SaaS platform engineering, strengthening our product and infrastructure capabilities." 
    },
    { 
      year: "2023", 
      title: "Diverse Client Ecosystem", 
      desc: "Delivered 40+ digital platforms for growing startups, real estate firms, and e-commerce companies across Southeast Asia and global markets." 
    },
    { 
      year: "2024", 
      title: "Official Corporate Entity", 
      desc: "Officially registered as PT Kapitech Digital Indonesia in South Tangerang, standardizing enterprise delivery and continuous client SLA support." 
    }
  ];

  const journeyId = [
    { 
      year: "2021", 
      title: "Awal Berdirinya Agensi", 
      desc: "Didirikan sebagai studio digital khusus oleh Fikri Nurlete dan Reynaldo Fransiskus Anakotta, menghadirkan produk web kustom dan identitas brand modern." 
    },
    { 
      year: "2022", 
      title: "Ekspansi Rekayasa Software", 
      desc: "Memperluas kapabilitas ke pengembangan aplikasi web full-stack dan rekayasa platform SaaS, sekaligus memperkuat kapabilitas produk dan infrastruktur kami." 
    },
    { 
      year: "2023", 
      title: "Ekosistem Klien Beragam", 
      desc: "Menyelesaikan 40+ platform digital untuk startup berkembang, perusahaan properti, dan bisnis e-commerce di Asia Tenggara dan pasar global." 
    },
    { 
      year: "2024", 
      title: "Entitas Badan Hukum Resmi", 
      desc: "Resmi terdaftar sebagai PT Kapitech Digital Indonesia di Tangerang Selatan, menstandarisasi delivery kelas korporat dan garansi SLA berkesinambungan." 
    }
  ];

  const journey = language === 'id' ? journeyId : journeyEn;

  const techStackEn = [
    { 
      category: "Frontend Engineering", 
      subtitle: "Fast, accessible, and reactive interfaces",
      badge: "Modern Web",
      icon: <Code2 size={22} className="text-brand-red" />,
      tools: [
        { name: "React 18+", level: "Primary UI" },
        { name: "Next.js (App Router)", level: "SSR / SSG" },
        { name: "TypeScript", level: "Type-Safety" },
        { name: "Tailwind CSS", level: "Design Tokens" },
        { name: "Motion", level: "Micro-Interactions" },
        { name: "Vite", level: "Build Tooling" }
      ]
    },
    { 
      category: "Backend & Cloud Services", 
      subtitle: "Scalable APIs and robust databases",
      badge: "Full-Stack Core",
      icon: <Server size={22} className="text-brand-red" />,
      tools: [
        { name: "Node.js / Express", level: "API Runtime" },
        { name: "PostgreSQL", level: "Relational DB" },
        { name: "Firebase / Firestore", level: "Realtime & Auth" },
        { name: "RESTful & GraphQL", level: "Contract Design" },
        { name: "Prisma & Drizzle", level: "Type-Safe ORM" },
        { name: "Redis", level: "In-Memory Cache" }
      ]
    },
    { 
      category: "Design & Product Systems", 
      subtitle: "User-centric research & Figma systems",
      badge: "Creative Suite",
      icon: <Palette size={22} className="text-brand-red" />,
      tools: [
        { name: "Figma & FigJam", level: "Prototypes & UI" },
        { name: "Design Tokens", level: "Cross-Platform" },
        { name: "Adobe Illustrator", level: "Vector Systems" },
        { name: "Adobe Photoshop", level: "Asset Retouching" },
        { name: "Spline 3D", level: "3D Interaction" },
        { name: "Miro", level: "Flow Mapping" }
      ]
    },
    { 
      category: "DevOps & Infrastructure", 
      subtitle: "Automated CI/CD and secure deployments",
      badge: "Cloud Scalability",
      icon: <Cloud size={22} className="text-brand-red" />,
      tools: [
        { name: "Google Cloud Platform", level: "Managed Cloud" },
        { name: "Amazon Web Services", level: "S3 & Compute" },
        { name: "Vercel & Netlify", level: "Edge Hosting" },
        { name: "Docker", level: "Containerization" },
        { name: "GitHub Actions", level: "CI/CD Pipeline" },
        { name: "Cloudflare", level: "DNS & Security" }
      ]
    }
  ];

  const techStackId = [
    { 
      category: "Rekayasa Frontend", 
      subtitle: "Antarmuka cepat, aksesibel, dan reaktif",
      badge: "Web Modern",
      icon: <Code2 size={22} className="text-brand-red" />,
      tools: [
        { name: "React 18+", level: "UI Utama" },
        { name: "Next.js (App Router)", level: "SSR / SSG" },
        { name: "TypeScript", level: "Keamanan Tipe" },
        { name: "Tailwind CSS", level: "Token Desain" },
        { name: "Motion", level: "Mikro-Interaksi" },
        { name: "Vite", level: "Build Tool" }
      ]
    },
    { 
      category: "Backend & Layanan Cloud", 
      subtitle: "API skalabel dan database tangguh",
      badge: "Inti Full-Stack",
      icon: <Server size={22} className="text-brand-red" />,
      tools: [
        { name: "Node.js / Express", level: "Runtime API" },
        { name: "PostgreSQL", level: "Database Relasional" },
        { name: "Firebase / Firestore", level: "Realtime & Otentikasi" },
        { name: "RESTful & GraphQL", level: "Desain Kontrak API" },
        { name: "Prisma & Drizzle", level: "ORM Bertipe Aman" },
        { name: "Redis", level: "Cache Memori Cepat" }
      ]
    },
    { 
      category: "Sistem Desain & Produk", 
      subtitle: "Riset pengguna & sistem desain Figma",
      badge: "Suite Kreatif",
      icon: <Palette size={22} className="text-brand-red" />,
      tools: [
        { name: "Figma & FigJam", level: "Prototipe & UI" },
        { name: "Design Tokens", level: "Lintas Platform" },
        { name: "Adobe Illustrator", level: "Sistem Vektor" },
        { name: "Adobe Photoshop", level: "Retouching Visual" },
        { name: "Spline 3D", level: "Interaksi 3D" },
        { name: "Miro", level: "Pemetaan Alur" }
      ]
    },
    { 
      category: "DevOps & Infrastruktur Cloud", 
      subtitle: "CI/CD otomatis dan deployment aman",
      badge: "Skalabilitas Cloud",
      icon: <Cloud size={22} className="text-brand-red" />,
      tools: [
        { name: "Google Cloud Platform", level: "Cloud Terkelola" },
        { name: "Amazon Web Services", level: "S3 & Komputasi" },
        { name: "Vercel & Netlify", level: "Hosting Edge" },
        { name: "Docker", level: "Kontainerisasi" },
        { name: "GitHub Actions", level: "Pipeline CI/CD" },
        { name: "Cloudflare", level: "DNS & Keamanan" }
      ]
    }
  ];

  const techStack = language === 'id' ? techStackId : techStackEn;

  const teamEn = [
    {
      name: "Fikri Nurlete",
      role: "Founder & Chief Executive Officer",
      image: "https://raw.githubusercontent.com/Kapitech-Agency/Kapitech-Agency.github.io/main/public/1.png",
      bio: "Leads agency vision, technical architecture, and client partnerships to deliver scalable digital products."
    },
    {
      name: "Reynaldo Fransiskus Anakotta",
      role: "Chief Techology Officer",
      image: "https://raw.githubusercontent.com/Kapitech-Agency/Kapitech-Agency.github.io/main/public/3.png",
      bio: "Leads technical architecture, engineering standards, and system scalability to ensure reliable product delivery."
    },
    {
      name: "Hendri Hassan",
      role: "Executive Creative Director",
      image: "https://raw.githubusercontent.com/Kapitech-Agency/Kapitech-Agency.github.io/main/public/2.png",
      bio: "Directs visual design systems, brand identity, and intuitive user experience standards."
    },
    {
      name: "Ibrahim M.I",
      role: "Project Executive",
      image: "https://raw.githubusercontent.com/Kapitech-Agency/Kapitech-Agency.github.io/main/public/5.png",
      bio: "Manages project timelines, client communications, and cross-functional coordination to ensure smooth delivery."
    },
    {
      name: "Akell Ahmed",
      role: "Chief People Officer",
      image: "https://raw.githubusercontent.com/Kapitech-Agency/Kapitech-Agency.github.io/main/public/4.png",
      bio: "Leads talent acquisition, team culture, and organizational development to support agency growth."
    }
  ];

  const teamId = [
    {
      name: "Fikri Nurlete",
      role: "Pendiri & Chief Executive Officer",
      image: "https://raw.githubusercontent.com/Kapitech-Agency/Kapitech-Agency.github.io/main/public/1.png",
      bio: "Memimpin visi agensi, arsitektur teknis, dan kemitraan klien untuk produk digital berskala tinggi."
    },
    {
      name: "Reynaldo Fransiskus Anakotta",
      role: "Chief Technology Officer",
      image: "https://raw.githubusercontent.com/Kapitech-Agency/Kapitech-Agency.github.io/main/public/3.png",
      bio: "Memimpin arsitektur teknis, standar rekayasa, dan skalabilitas sistem untuk memastikan keandalan rilis produk."
    },
    {
      name: "Hendri Hassan",
      role: "Executive Creative Director",
      image: "https://raw.githubusercontent.com/Kapitech-Agency/Kapitech-Agency.github.io/main/public/2.png",
      bio: "Memimpin arahan visual, sistem identitas brand, dan standar pengalaman pengguna modern."
    },
    {
      name: "Ibrahim M.I",
      role: "Project Executive",
      image: "https://raw.githubusercontent.com/Kapitech-Agency/Kapitech-Agency.github.io/main/public/5.png",
      bio: "Mengelola jadwal proyek, komunikasi klien, dan koordinasi lintas tim untuk memastikan kelancaran penyelesaian proyek."
    },
    {
      name: "Akell Ahmed",
      role: "Chief People Officer",
      image: "https://raw.githubusercontent.com/Kapitech-Agency/Kapitech-Agency.github.io/main/public/4.png",
      bio: "Memimpin rekrutmen talenta, budaya tim, dan pengembangan organisasi untuk mendukung pertumbuhan agensi."
    }
  ];

  const team = language === 'id' ? teamId : teamEn;

  return (
    <div className="bg-dark-base text-white min-h-screen selection:bg-brand-red selection:text-white relative">
      {/* Hero Section */}
      <PublicPageHero
        eyebrow={t('about.tag')}
        title="Kapitech Agency"
        titleNode={
          language === 'id'
            ? <>Agensi digital yang dirancang untuk <span className="text-brand-red">kejelasan dan pertumbuhan</span>.</>
            : <>A digital agency engineered for <span className="text-brand-red">clarity and growth</span>.</>
        }
        description={t('about.subtitle')}
      />

      {/* Corporate Information */}
      <section aria-labelledby="about-corporate-title" className="border-b border-dark-subtle bg-dark-base px-4 py-16 sm:px-6 sm:py-20 md:px-12 md:py-24">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:gap-10 xl:gap-12">
            <div>
              <span className="kapi-section-label">
                {language === 'id' ? 'Informasi Korporat' : 'Corporate Information'}
              </span>

              <h2 id="about-corporate-title" className="mt-5 max-w-3xl font-display text-3xl font-semibold leading-[1.02] tracking-[-0.055em] text-white sm:text-4xl md:text-5xl lg:text-[3.75rem]">
                {language === 'id'
                  ? <>Agensi digital untuk <span className="text-brand-red">produk yang lebih baik.</span></>
                  : <>A digital agency for <span className="text-brand-red">better digital products.</span></>}
              </h2>

              <p className="mt-6 max-w-2xl text-sm font-light leading-7 text-[#A0A5B0] sm:text-base sm:leading-8">
                {language === 'id'
                  ? 'Kapitech Agency adalah Digital Product Design & Engineering Agency yang berbasis di Tangerang Selatan, Indonesia. Kami membantu bisnis merancang, membangun, dan mengembangkan produk digital melalui perpaduan strategi produk, desain, dan rekayasa software.'
                  : 'Kapitech Agency is a Digital Product Design & Engineering Agency based in South Tangerang, Indonesia. We help businesses design, build, and improve digital products by connecting product strategy, design, and software engineering.'}
              </p>

              <p className="mt-4 max-w-2xl text-sm font-light leading-7 text-text-body sm:text-base sm:leading-8">
                {language === 'id'
                  ? 'Kami mengutamakan ruang lingkup yang jelas, komunikasi langsung, serta keputusan desain dan teknis yang selaras dengan kebutuhan pengguna dan tujuan bisnis.'
                  : 'Our work is guided by clear scope, direct communication, and design and engineering decisions aligned with user needs and business goals.'}
              </p>

              <Link
                to="/services"
                className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/[0.12] px-5 py-3 text-xs font-mono font-semibold uppercase tracking-[0.12em] text-white transition-colors duration-200 hover:border-brand-red/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red/60"
              >
                <span>{language === 'id' ? 'Jelajahi layanan' : 'Explore our services'}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>

              <div className="mt-9 grid grid-cols-2 gap-5 border-t border-white/[0.08] pt-6 sm:max-w-lg sm:gap-8">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#747C89]">
                    {language === 'id' ? 'Berdiri sejak' : 'Established'}
                  </span>
                  <p className="mt-2 text-2xl font-display font-semibold tracking-[-0.04em] text-white">2021</p>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#747C89]">
                    {language === 'id' ? 'Cakupan proyek' : 'Project coverage'}
                  </span>
                  <p className="mt-2 text-sm font-medium leading-6 text-white">
                    {language === 'id' ? 'Indonesia & pasar global' : 'Indonesia & global markets'}
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111216]">
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1200"
                  alt={language === 'id' ? 'Sekelompok profesional berkolaborasi dalam pekerjaan' : 'Professionals collaborating around a table'}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="border-t border-white/[0.08] p-5 sm:p-6">
                <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.16em] text-brand-red">
                  {language === 'id' ? 'Prinsip Kerja' : 'Our Approach'}
                </span>
                <p className="mt-2 font-display text-xl font-semibold tracking-[-0.035em] text-white sm:text-2xl">
                  {language === 'id'
                    ? 'Kualitas, presisi, dan komitmen.'
                    : 'Quality, precision, and commitment.'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111216] sm:mt-10 lg:mt-12">
            <div className="flex flex-col gap-1 border-b border-white/[0.08] px-5 py-5 sm:px-7 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
              <h3 className="text-sm font-semibold text-white">
                {language === 'id' ? 'Profil Perusahaan' : 'Company Profile'}
              </h3>
              <p className="text-xs font-light leading-5 text-text-body lg:text-right">
                {language === 'id' ? 'Identitas usaha dan informasi operasional' : 'Business identity and operating details'}
              </p>
            </div>

            <dl className="grid grid-cols-1 gap-px bg-white/[0.08] sm:grid-cols-2 xl:grid-cols-[0.9fr_1fr_1.75fr_0.9fr]">
              <div className="min-w-0 bg-[#111216] px-5 py-5 sm:px-6">
                <dt className="text-[10px] font-mono uppercase tracking-[0.13em] text-[#747C89]">
                  {language === 'id' ? 'Badan usaha' : 'Legal entity'}
                </dt>
                <dd className="mt-2 text-sm font-medium leading-6 text-white">PT Kapitech Digital Indonesia</dd>
              </div>

              <div className="min-w-0 bg-[#111216] px-5 py-5 sm:px-6">
                <dt className="text-[10px] font-mono uppercase tracking-[0.13em] text-[#747C89]">
                  {language === 'id' ? 'Fokus usaha' : 'Business focus'}
                </dt>
                <dd className="mt-2 text-sm font-medium leading-6 text-white">
                  Digital Product Design & Engineering
                </dd>
              </div>

              <div className="min-w-0 bg-[#111216] px-5 py-5 sm:px-6">
                <dt className="flex items-start gap-2 text-[10px] font-mono uppercase tracking-[0.13em] text-[#747C89]">
                  <MapPin size={12} className="mt-0.5 shrink-0 text-brand-red" aria-hidden="true" />
                  {language === 'id' ? 'Kantor' : 'Headquarters'}
                </dt>
                <dd className="mt-2 text-sm font-medium leading-6 text-[#D4D7DE]">
                  Linea Residence, Block G No. 5, Melati Loka Street, Paku Jaya, North Serpong, South Tangerang City, Banten 15220, Indonesia
                </dd>
              </div>

              <div className="min-w-0 bg-[#111216] px-5 py-5 sm:px-6">
                <dt className="flex items-start gap-2 text-[10px] font-mono uppercase tracking-[0.13em] text-[#747C89]">
                  <Globe size={12} className="mt-0.5 shrink-0 text-brand-red" aria-hidden="true" />
                  {language === 'id' ? 'Pasar' : 'Markets'}
                </dt>
                <dd className="mt-2 text-sm font-medium leading-6 text-white">
                  {language === 'id' ? 'Indonesia · Asia Tenggara · Global' : 'Indonesia · Southeast Asia · Global'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Executive Leadership */}
      <section className="relative overflow-hidden border-b border-dark-subtle bg-dark-base px-4 py-16 sm:px-6 sm:py-20 md:px-12 md:py-28" id="team" aria-labelledby="about-leadership-title">

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="mb-10 grid gap-6 lg:mb-12 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-10">
            <div className="max-w-4xl">
              <span className="kapi-section-label mb-5">
                {t('about.leadership.tag')}
              </span>
              <motion.h2
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-12% 0px' }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                id="about-leadership-title" className="mt-4 max-w-4xl text-3xl font-display font-semibold leading-[1.01] tracking-[-0.06em] text-white sm:text-4xl md:text-5xl lg:text-[4rem]"
              >
                {t('about.leadership.title')}
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-12% 0px' }}
                transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="mt-5 max-w-2xl text-sm font-light leading-[1.85] text-text-body sm:text-base"
              >
                {t('about.leadership.subtitle')}
              </motion.p>
            </div>

            <div className="hidden lg:flex lg:flex-col lg:items-end lg:gap-3">
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-text-body">
                {language === 'id' ? 'Tim inti' : 'Core team'}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-3xl font-display font-semibold tracking-[-0.05em] text-white">{String(team.length).padStart(2, '0')}</span>
                <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-text-body">
                  {language === 'id' ? 'Peran kepemimpinan' : 'Leadership roles'}
                </span>
              </div>
            </div>
          </div>

          {team[0] && (
            <motion.article
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="group relative mb-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111216] transition-colors duration-200 hover:border-white/[0.15]"
            >
              <div className="grid min-w-0 lg:grid-cols-[minmax(320px,0.78fr)_minmax(0,1.22fr)]">
                <div className="relative flex min-h-[320px] items-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.045),transparent_55%)] p-5 sm:min-h-[430px] sm:p-6 lg:min-h-[500px]">
                  <div className="relative w-full overflow-hidden rounded-xl border border-white/[0.06] bg-[#0D0E11] aspect-[16/15]">
                    <img
                      src={team[0].image}
                      alt={`${team[0].name}, ${team[0].role}`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-none"
                    />
                    <div className="absolute bottom-4 left-4 flex items-center gap-2.5 sm:bottom-5 sm:left-5 sm:gap-3">
                      <span className="inline-flex rounded-full border border-white/[0.12] bg-[#090A0C]/90 px-3 py-1.5 text-[10px] font-mono uppercase tracking-[0.12em] text-white">
                        01
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/65">
                        {language === 'id' ? 'Pimpinan eksekutif' : 'Executive lead'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex min-w-0 flex-col justify-between p-6 sm:p-8 lg:p-10 xl:p-12">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-brand-red">
                        {language === 'id' ? 'Kepemimpinan Eksekutif' : 'Executive Leadership'}
                      </span>
                      <span className="h-px w-6 bg-white/[0.12]" aria-hidden="true" />
                      <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-text-body">
                        {String(1).padStart(2, '0')} / {String(team.length).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="mt-5 max-w-3xl text-3xl font-display font-semibold leading-[0.96] tracking-[-0.055em] text-white sm:text-4xl lg:text-[3.4rem]">
                      {team[0].name}
                    </h3>
                    <p className="mt-3 text-xs font-mono uppercase tracking-[0.12em] text-[#A7ACB5] sm:text-sm">
                      {team[0].role}
                    </p>
                    <p className="mt-6 max-w-2xl text-sm font-light leading-[1.85] text-text-body sm:text-base">
                      {team[0].bio}
                    </p>
                  </div>

                  <div className="mt-10 border-t border-white/[0.07] pt-6">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-text-body">
                          {language === 'id' ? 'Fokus kepemimpinan' : 'Leadership focus'}
                        </span>
                        <p className="mt-2 text-sm font-medium leading-relaxed text-white">
                          {language === 'id' ? 'Visi, arsitektur, dan partnership' : 'Vision, architecture, and partnerships'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-text-body">
                          {language === 'id' ? 'Cara memimpin' : 'Leadership approach'}
                        </span>
                        <p className="mt-2 text-sm font-medium leading-relaxed text-white">
                          {language === 'id' ? 'Strategis, langsung, dan delivery-focused' : 'Strategic, direct, and delivery-focused'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.article>
          )}

          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {team.slice(1).map((member, index) => {
              const focusEn = [
                'Technical Architecture, Engineering Standards, System Scalability',
                'Creative direction & brand systems',
                'Project Timelines, Client Communications, Cross-Functional Coordination',
                'Talent Acquisition, Team Culture, Organizational Development'
              ][index];
              const focusId = [
                'Arsitektur Teknis, Standar Rekayasa, Skalabilitas Sistem',
                'Arahan kreatif & sistem brand',
                'Jadwal Proyek, Komunikasi Klien, Koordinasi Lintas Tim',
                'Rekrutmen Talenta, Budaya Tim, Pengembangan Organisasi'
              ][index];

              return (
                <motion.article
                  key={member.name}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-10% 0px' }}
                  transition={{ duration: 0.55, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111216] transition-[border-color,background-color] duration-200 hover:border-white/[0.15] hover:bg-[#141519]"
                >
                  <div className="relative aspect-[16/15] overflow-hidden bg-[#171920]">
                    <img
                      src={member.image}
                      alt={`${member.name}, ${member.role}`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-none"
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-white/[0.1] bg-[#090A0C]/90 px-2.5 py-1 text-[10px] font-mono tabular-nums text-white/85">
                      {String(index + 2).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="min-w-0 p-5 sm:p-6">
                    <h3 className="text-lg font-display font-semibold leading-tight tracking-[-0.04em] text-white transition-colors duration-300 group-hover:text-brand-red">
                      {member.name}
                    </h3>
                    <p className="mt-2 text-[10px] font-mono uppercase leading-[1.4] tracking-[0.12em] text-brand-red sm:text-[11px]">
                      {member.role}
                    </p>
                    <div className="mt-4 border-t border-white/[0.07] pt-4">
                      <span className="text-[9px] font-mono uppercase tracking-[0.14em] text-text-body">
                        {language === 'id' ? 'Fokus' : 'Focus'}
                      </span>
                      <p className="mt-1.5 text-xs font-medium leading-relaxed text-white/90">
                        {language === 'id' ? focusId : focusEn}
                      </p>
                    </div>
                    <p className="mt-3 text-xs font-light leading-[1.75] text-text-body">
                      {member.bio}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Principles / Values */}
      <section aria-labelledby="about-principles-title" className="relative z-10 overflow-hidden border-b border-dark-subtle bg-dark-base px-4 py-16 sm:px-6 sm:py-24 md:px-12">

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-10 max-w-3xl sm:mb-14 md:mb-16">
            <span className="kapi-section-label mb-5">
              {language === 'id' ? 'Prinsip Kerja Kami' : 'Our Principles'}
            </span>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-12% 0px' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              id="about-principles-title" className="mt-4 max-w-3xl text-3xl font-display font-semibold leading-[1.02] tracking-[-0.06em] text-white sm:text-4xl md:text-5xl lg:text-[4rem]"
            >
              {language === 'id' ? 'Bagaimana kami menangani setiap proyek.' : 'How we approach every project.'}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-12% 0px' }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-2xl text-sm font-light leading-[1.85] text-text-body sm:text-base"
            >
              {language === 'id'
                ? 'Kami memegang standar ketat untuk kegunaan, kecepatan, dan dampak bisnis nyata.'
                : 'We hold our work to strict standards of usability, speed, and business impact.'}
            </motion.p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3 lg:gap-5">
            {values.map((v, i) => (
              <motion.article
                key={v.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="group relative flex min-w-0 min-h-[230px] flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111216] p-6 transition-[border-color,background-color] duration-200 hover:border-white/[0.15] hover:bg-[#141519] sm:min-h-[250px] sm:p-7 md:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-red/20 bg-brand-red/10 text-brand-red transition-none sm:h-12 sm:w-12">
                    {v.icon}
                  </div>
                  <span className="pt-1 text-[10px] font-mono tabular-nums tracking-[0.14em] text-text-body">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>

                <div className="mt-8 min-w-0">
                  <h3 className="text-xl font-display font-semibold leading-tight tracking-[-0.04em] text-white sm:text-[1.35rem]">
                    {v.title}
                  </h3>
                  <p className="mt-3 text-sm font-light leading-[1.8] text-text-body">
                    {v.desc}
                  </p>
                </div>

              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Journey */}
      <section aria-labelledby="about-journey-title" className="relative z-10 overflow-hidden border-b border-dark-subtle bg-dark-base px-4 py-16 sm:px-6 sm:py-24 md:px-12">

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-10 max-w-3xl sm:mb-14 md:mb-16">
            <span className="kapi-section-label mb-5">
              {language === 'id' ? 'Sejarah Agensi' : 'Agency History'}
            </span>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-12% 0px' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              id="about-journey-title" className="mt-4 max-w-3xl text-3xl font-display font-semibold leading-[1.02] tracking-[-0.06em] text-white sm:text-4xl md:text-5xl lg:text-[4rem]"
            >
              {language === 'id' ? 'Perjalanan pertumbuhan kami yang berkelanjutan.' : 'Our journey of continuous growth.'}
            </motion.h2>
          </div>

          <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {journey.map((item, index) => (
              <motion.article
                key={item.year}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="group relative flex min-w-0 min-h-[220px] flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111216] p-6 transition-[border-color,background-color] duration-200 hover:border-white/[0.15] hover:bg-[#141519] sm:min-h-[250px] sm:p-7 lg:p-8"
              >
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-2xl font-display font-semibold tracking-[-0.05em] text-brand-red font-mono sm:text-[1.7rem]">
                      {item.year}
                    </span>
                    <span className="text-[10px] font-mono tabular-nums tracking-[0.14em] text-text-body">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="mt-8 min-w-0">
                    <h3 className="text-lg font-display font-semibold leading-tight tracking-[-0.035em] text-white sm:text-xl">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm font-light leading-[1.8] text-text-body">
                      {item.desc}
                    </p>
                  </div>
                </div>

              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Redesigned Technology Stack Grid */}
      <section aria-labelledby="about-stack-title" className="relative z-10 overflow-hidden border-b border-dark-subtle bg-dark-base px-4 py-16 sm:px-6 sm:py-24 md:px-12">

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-10 max-w-3xl sm:mb-14 md:mb-16">
            <span className="kapi-section-label mb-5">
              {t('about.tools.tag')}
            </span>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-12% 0px' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              id="about-stack-title" className="mt-4 max-w-3xl text-3xl font-display font-semibold leading-[1.02] tracking-[-0.06em] text-white sm:text-4xl md:text-5xl lg:text-[4rem]"
            >
              {t('about.tools.title')}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-12% 0px' }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-2xl text-sm font-light leading-[1.85] text-text-body sm:text-base"
            >
              {t('about.tools.subtitle')}
            </motion.p>
          </div>

          <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:gap-5">
            {techStack.map((stack, index) => (
              <motion.article
                key={stack.category}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ duration: 0.5, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
                className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111216] p-6 transition-[border-color,background-color] duration-200 hover:border-white/[0.15] hover:bg-[#141519] sm:p-7 lg:p-8"
              >
                <div className="min-w-0">
                  <div className="flex min-w-0 items-start justify-between gap-4 sm:gap-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-red/20 bg-brand-red/10 text-brand-red transition-none sm:h-12 sm:w-12">
                      {stack.icon}
                    </div>
                    <span className="max-w-[72%] rounded-full border border-white/[0.08] bg-dark-base px-2.5 py-1 text-right text-[9px] font-mono leading-[1.4] text-brand-red sm:max-w-[68%] sm:text-[10px]">
                      {stack.badge}
                    </span>
                  </div>

                  <div className="mt-7 min-w-0">
                    <h3 className="text-lg font-display font-semibold leading-tight tracking-[-0.035em] text-white transition-colors duration-300 group-hover:text-brand-red sm:text-xl">
                      {stack.category}
                    </h3>
                    <p className="mt-2 text-sm font-light leading-relaxed text-text-body">
                      {stack.subtitle}
                    </p>
                  </div>

                  <div className="mt-6 space-y-2 border-t border-white/[0.07] pt-4">
                    {stack.tools.map((tool) => (
                      <div
                        key={tool.name}
                        className="flex min-w-0 items-center justify-between gap-3 border-b border-white/[0.06] py-3 last:border-b-0"
                      >
                        <span className="min-w-0 text-xs font-medium leading-relaxed text-white">
                          {tool.name}
                        </span>
                        <span className="max-w-[44%] shrink-0 text-right text-[9px] font-mono uppercase leading-[1.45] text-text-body sm:text-[10px]">
                          {tool.level}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.article>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};
