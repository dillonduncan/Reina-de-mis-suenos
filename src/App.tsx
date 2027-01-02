import { useState, useEffect, useRef } from 'react';
import { MagicWordModal } from './components/auth/MagicWordModal';
import { Heart, PartyPopper } from 'lucide-react';
import { TimeLine } from './components/timeline/TimeLine';
import { TimelineData } from './data/TimeLineData';
import { VinylPlayer } from './components/audio/VinylPlayer';
import { playList } from './data/SongsData';
import { Cartita } from './components/letter/Cartita';
import { RelacionCounter } from './components/counter/RelacionCounter';
import { LogoutButton } from './components/auth/LogoutButton';
import { SkyBackground } from './components/background/SkyBackground';
import { AnimatePresence, motion } from 'framer-motion';
import { ConfettiRain } from './components/ui/ConfettiRain';
import { HeartsRain } from './components/ui/HeartsRain';
import type { TimelineItem } from './types';
import {
  fetchTimelineItems,
  createTimeLineItem,
  type NewTimelineItem,
} from './services/timeLineService';

type TimelineItemWithMeta = TimelineItem & {
  createdAt?: unknown;
};

const toMillis = (value: unknown): number | null => {
  if (value == null) return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'object' && 'toMillis' in value) {
    const fn = (value as { toMillis?: () => number }).toMillis;
    return typeof fn === 'function' ? fn() : null;
  }
  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? null : parsed;
};

const isNumericId = (id: string | number): boolean => /^\d+$/.test(String(id).trim());

const sortTimelineNewestFirst = (a: TimelineItem, b: TimelineItem): number => {
  const itemA = a as TimelineItemWithMeta;
  const itemB = b as TimelineItemWithMeta;

  const aIsNum = isNumericId(a.id);
  const bIsNum = isNumericId(b.id);

  const timeA = toMillis(itemA.createdAt);
  const timeB = toMillis(itemB.createdAt);

  // 1. Si ambos tienen createdAt, el más reciente va primero
  if (timeA !== null && timeB !== null && timeA !== timeB) {
    return timeB - timeA;
  }

  // 2. Si uno es nuevo con timestamp y el otro es histórico sin timestamp, el nuevo va arriba
  if (!aIsNum && timeA !== null && bIsNum && timeB === null) return -1;
  if (!bIsNum && timeB !== null && aIsNum && timeA === null) return 1;

  // 3. Históricos numéricos (1..59): de mayor a menor (59 arriba, 1 al fondo)
  if (aIsNum && bIsNum) {
    return Number(b.id) - Number(a.id);
  }

  // 4. IDs de Firestore sin createdAt van por encima de los históricos
  if (!aIsNum && bIsNum) return -1;
  if (aIsNum && !bIsNum) return 1;

  return String(b.id).localeCompare(String(a.id));
};

function App() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [currentMessage, setCurrentMessage] = useState<string | null>(null);
  const [clickKey, setClickKey] = useState(0);
  const [showBirthdayBanner, setShowBirthdayBanner] = useState(true);
  const [showCumpleMesBanner, setShowCumpleMesBanner] = useState(true);
  const [showConstellation, setShowConstellation] = useState(false);
  const [constellationRun, setConstellationRun] = useState(0);
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>(() =>
    [...TimelineData].sort(sortTimelineNewestFirst)
  );
  const constellationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const BIRTHDAY_MONTH = 11;
  const BIRTHDAY_DAY = 7;
  const CUMPLIMOS_MES = 4;

  const today = new Date();
  const isBirthdayToday =
    (today.getMonth() + 1) === BIRTHDAY_MONTH &&
    today.getDate() === BIRTHDAY_DAY;

  const isCumpleMes = today.getDate() === CUMPLIMOS_MES;

  const handleUnlock = () => {
    if (constellationTimeoutRef.current) {
      clearTimeout(constellationTimeoutRef.current);
      constellationTimeoutRef.current = null;
    }
    setShowCumpleMesBanner(true);
    setShowBirthdayBanner(true);
    setShowConstellation(false);
    setIsUnlocked(true);
  };

  const moonMessages = [
    "Tu Puedes con Todo, Mi Reina",
    "Yo Creo en Ti, Mi Niña",
    "Eres MAravillosa",
    "Vamos con toda, tu puedes",
    "Vamos moral de perro viejo carajo",
    "Ya sabias que te ves hermosa hoy, verdad?",
    "Beshito para que no te rindas",
    "Te Extraño",
    "Ay Mi Niña, Mi Niña",
    "Te Quiero, Mi Princesa",
    "La Razon Eres Tu",
    "Te Amoooteeee",
    "Reina de Mis Sueños",
    "Seran tus Ojooss, Tus Ojooss Color Marroooonnn",
    "Quizás Tan Solo Seas Tu, Quizas Tan Soloo Sea Yo",
    "Ven y Transforma Mi Mundo, Mujer",
    "Tu Sonrisa es lo mas Bonito que Existe",
    "Libraameee, de Nooo Podeerr Ooirr Tu Voooozzzz",
    "Hoy Descubri el Amor al Final de Tus Besoss",
    "Mi Amor Eres Tuu, Tu Loco Soy Yoo",
    "Mi Reina Consentidaa",
    "Ay Porque Sin Tus Besos Yo No Tengo Nadaa",
    "See Felizzz, que Yo soy el Hombre mas Feliz Desde que nos Cuadramooossss",
    "Valioo la Pena Esperarlo, si un Beso Tuyo es la Glooorriaaaa",
    "Teee AAAMOOOO",
    "Quiubo Mamasiitaa",
    "De el Brillo de tus Ojos Aprendi a Decir 'Te Amo'",
    "Y Te Amoo y Te Amooo y Te Amooo y Te Amooo",
    "y Te Pienso y Te Sueño y Te Sueño y Te Piensoo",
    "Este es el Amor mas Grande del Planeta",
    "I Dont't Belieevee that Anybodyyy Feels the Way I do, Abut you Noowww",
    "You're My Wonderwaaaalllll",
    "You're the Closest to Heaven that I'll Ever Be",
    "Lo Siento si te Lastime",
    "Eres mi Estrellita",
    "Andd The Reason iss Youu",
    "Abachito?",
    "Cuidate Mucho, Toma Agua, Come bien, Duerme bien",
    "Cual es la planta mas valiente?",
    "Sabias que en el universo hay millones de estrellas? pero nadie tiene una, Solo Yo",
    "Usted esta bien rica mamasiita",
    "Eres Increible, Puedes Lograr lo que te Propongas",
    "Sonrie (por dentro), al menos que estes conmigo",
    "Te amo ¿ya te habia dicho?",
    "AYYYYYYYYYY, el hombre que trabaja y beebeee",
    "Eres Mia Solo Mia ¿OK?",
    "Beshitos a Tu Frentecita Preciosa",
    "Se come todo -_-",
    "Besoosss, MUAK MUAK",
    "Besos pa mis lindas",
    "Mi Princesa",
    "Mi Reina",
    "Mi Niña",
    "Mi Estrellita",
    "Lindaaaa",
    "Te ves Preciosa Hoy",
    "Ven asomatee amoorr",
    "Y cuando las cosas esten mal, llora, pero valora mientras sonrias",
    "Dont't worry, be happy",
    "ME AMAASS?",
    "Cada vez que Sonries una Estrella Aumenta su Brillo",
    "Tu sabes como se llama el doble de riesgo del agente 007? 014 JAJAAJAJJAJAJ",
    "Como se dice 'Misterio' en china? CHANCHANCHAN JAJAAJAJAJAJJ",
    "Quisiera ser pobre por un dia. Esto de serlo todos los dias ya esta canson"
  ];

  const mensajeCarta = `Jelou broder, ¿Como se siente mi niña? esto es un lugar donde puedes ver nuestra historia, para que nunca se te olvide cuanto te ama tu principe, para que sepas que aqui estare para cuidarte.
    Gracias por cada uno de estos momentos, gracias por tus caricias, gracias por tu amor.
    TE AMO, TE QUIERO Y TE EXTRAÑO, de aqui a las estrellas.
  `;

  const handleMoonClick = () => {
    const randomMsg = moonMessages[Math.floor(Math.random() * moonMessages.length)];
    setCurrentMessage(randomMsg);
    setClickKey((prev) => prev + 1);

    setTimeout(() => {
      setCurrentMessage(null);
    }, 3500);
  };

  const handleToggleConstellation = () => {
    if (constellationTimeoutRef.current) {
      clearTimeout(constellationTimeoutRef.current);
    }

    setConstellationRun((prev) => prev + 1);
    setShowConstellation(true);

    constellationTimeoutRef.current = setTimeout(() => {
      setShowConstellation(false);
      constellationTimeoutRef.current = null;
    }, 3000);
  };

  useEffect(() => {
    if (!isUnlocked) return;

    let active = true;

    fetchTimelineItems()
      .then((remoteItems) => {
        if (!active) return;

        const mergedById = new Map<string, TimelineItem>();

        for (const localItem of TimelineData) {
          mergedById.set(String(localItem.id), localItem);
        }

        for (const remoteItem of remoteItems) {
          mergedById.set(String(remoteItem.id), remoteItem);
        }

        const mergedItems = Array.from(mergedById.values()).sort(sortTimelineNewestFirst);

        if (mergedItems.length > 0) {
          setTimelineItems(mergedItems);
        }
      })
      .catch((err) => {
        console.error('Error cargando items desde Firestore:', err);
      });

    return () => {
      active = false;
    };
  }, [isUnlocked]);

  const handleAddTimelineItem = async (newItem: Omit<NewTimelineItem, 'id'>) => {
    const saved = await createTimeLineItem(newItem);
    const savedWithTimestamp: TimelineItemWithMeta = {
      ...saved,
      createdAt: (saved as TimelineItemWithMeta).createdAt ?? Date.now(),
    };

    setTimelineItems((prev) =>
      [...prev, savedWithTimestamp].sort(sortTimelineNewestFirst)
    );
  };

  useEffect(() => {
    return () => {
      if (constellationTimeoutRef.current) {
        clearTimeout(constellationTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen text-magia-sky-100 font-sans relative overflow-hidden">
      {!isUnlocked && (
        <MagicWordModal onUnlock={handleUnlock} />
      )}

      {/* Fondo mágico global con constelaciones activadas desde el corazón */}
      {isUnlocked && (
        <SkyBackground
          showConstellation={showConstellation}
          constellationRun={constellationRun}
        />
      )}

      {/* banner de cumpleaños */}
      {isUnlocked && isBirthdayToday && showBirthdayBanner && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center px-4 bg-magia-dark/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: -50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 250, damping: 20 }}
            className="pointer-events-auto relative p-8 rounded-3xl bg-linear-to-b from-[#1a0b2e] via-[#0d071b] to-[#120a24] border-2 border-amber-300 text-center max-w-md shadow-[0_0_60px_rgba(251,191,36,0.5)] overflow-hidden"
          >
            <ConfettiRain />
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />

            <div className="inline-flex p-4 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 mb-4 animate-bounce">
              <PartyPopper className="w-10 h-10" />
            </div>

            <h2 className="text-3xl md:text-4xl font-script text-amber-200 mb-3 drop-shadow">
              ¡Feliz Cumpleaños, Mi Reina! 🎉
            </h2>

            <p className="text-sm md:text-base text-magia-sky-200/90 mb-6 leading-relaxed">
              Hoy el universo está de fiesta porque cumple años la estrellita mas hermosa. Que todos tus sueños se cumplan y que la vida te sonría hoy y siempre, eres maravillosa. ¡Te amo de aqui a las estrellas! 🎂✨💖
            </p>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowBirthdayBanner(false)}
              className="px-6 py-2.5 rounded-full bg-linear-to-r from-amber-400 to-pink-500 text-magia-dark font-bold shadow-lg shadow-amber-400/30 hover:brightness-110 transition-all cursor-pointer"
            >
              ✨¡Disfruta Tu Día!✨
            </motion.button>
          </motion.div>
        </div>
      )}

      {/* banner de cumple mes */}
      {isUnlocked && isCumpleMes && showCumpleMesBanner && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center px-4 bg-magia-dark/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: -50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 250, damping: 20 }}
            className="pointer-events-auto relative p-8 rounded-3xl bg-linear-to-b from-[#1a0b2e] via-[#0d071b] to-[#120a24] border-2 border-red-500 text-center max-w-md shadow-[0_0_60px_rgba(244,114,182,0.4)] overflow-hidden"
          >
            <HeartsRain />
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-sky-400/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-red-500/20 rounded-full blur-2xl pointer-events-none" />

            <div className="inline-flex p-4 rounded-full bg-red-400/20 border border-red-400 text-red-500 mb-4 animate-bounce">
              <Heart className="w-10 h-10" />
            </div>

            <h2 className="text-2xl md:text-3xl font-script text-amber-200 mb-3 drop-shadow">
              💖Hoy Damos Un Paso Mas en Nuestra Historia💖
            </h2>

            <p className="text-sm md:text-base text-magia-sky-200/90 mb-6 leading-relaxed">
              Otro mes mas de la mano, otro mes tomados del corazon, eres mi mujer, mi amiga, mi compañera, damos otro paso en nuestra historia y solo quiero seguir junto a ti, tomados de la mano hasta siempre. Te Amo, Mi Reina ✨💖
            </p>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowCumpleMesBanner(false)}
              className="px-6 py-2.5 rounded-full bg-linear-to-r from-sky-400 to-red-500 text-magia-dark font-bold shadow-lg shadow-amber-400/30 hover:brightness-110 transition-all cursor-pointer"
            >
              💖¡Disfrutemos Nuestro Día!💖
            </motion.button>
          </motion.div>
        </div>
      )}

      {/* LUNA */}
      {isUnlocked && (
        <motion.div
          whileHover={{ scale: 1.15 }}
          whileTap={{ rotate: [0, -6, 6, -6, 6, 0], scale: 1.05 }}
          transition={{ type: "spring", stiffness: 300, damping: 15 }}
          onClick={handleMoonClick}
          className="fixed top-3 right-3 md:top-10 md:right-20 w-28 h-28 md:w-52 md:h-52 drop-shadow-[0_0_60px_rgba(255,255,255,0.8)] cursor-pointer pointer-events-auto z-40"
        >
          <img
            src="/image/luna sin fondo.png"
            alt="Luna"
            className="w-full h-full object-contain filter brightness-110 contrast-105 pointer-events-none"
          />
        </motion.div>
      )}

      {/* mensaje con estrellitas */}
      <AnimatePresence>
        {currentMessage && (
          <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center px-4">
            <motion.div
              key={clickKey}
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ duration: 0.4, type: "spring", stiffness: 200, damping: 15 }}
              className="relative px-6 py-4 rounded-3xl bg-magia-dark/90 backdrop-blur-xl border border-magia-pink-400/50 text-magia-sky-100 shadow-[0_0_40px_rgba(244,114,182,0.3)] text-center max-w-sm"
            >
              <p className="font-script text-xl md:text-2xl text-magia-pink-200 drop-shadow">
                {currentMessage}
              </p>

              {[...Array(6)].map((_, i) => {
                const angle = (i * 360) / 6;
                const distance = 60;
                const x = Math.cos((angle * Math.PI) / 180) * distance;
                const y = Math.sin((angle * Math.PI) / 180) * distance;

                return (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                    animate={{ opacity: [0, 1, 0], x: x, y: y, scale: [0.5, 1.2, 0.2] }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.9)] pointer-events-none"
                  />
                );
              })}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Contenido principal */}
      {isUnlocked && (
        <main className="pb-72 w-full relative z-10 flex flex-col items-center pt-8 px-4">
          <RelacionCounter startDate='2025-07-04T14:00:00' />
          <LogoutButton onLogout={() => setIsUnlocked(false)} />
          <VinylPlayer songs={playList} />

          <div className="flex flex-col items-center justify-center text-center mt-6 mb-12">
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={handleToggleConstellation}
              aria-label="Activar constelaciones en el cielo"
              title="Toca para encender las constelaciones"
              className={`cursor-pointer mb-6 p-4 rounded-full bg-magia-pink-500/10 border transition-all shadow-lg shadow-magia-pink-500/20 ${showConstellation
                ? 'border-amber-300/70 text-amber-200 ring-2 ring-pink-400/40'
                : 'border-magia-pink-400/30 text-magia-pink-300 animate-pulse'
                }`}
            >
              <Heart className="w-12 h-12 fill-magia-pink-500 stroke-magia-pink-300" />
            </motion.button>

            <h1 className="text-4xl md:text-6xl font-script text-magia-sky-100 mb-4 drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
              Reina de mis sueños
            </h1>
            <p className="text-magia-sky-200/90 max-w-md mb-2 text-sm md:text-base font-medium drop-shadow">
              Bienvenida a la Patria Milagro. Mentiiraaaa.
            </p>
            <p className="text-magia-sky-200/90 max-w-md text-sm md:text-base font-medium drop-shadow">
              Bienvenida a Nuestra Linea del Tiempo, Mi Niña.
            </p>
          </div>

          <TimeLine items={timelineItems} onAddItem={handleAddTimelineItem} />

          <Cartita
            destinataria='Reina de mis Sueños'
            remitente='Miguel'
            mensaje={mensajeCarta}
          />
        </main>
      )}
    </div>
  );
}

export default App;