import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, Search, Calculator, BookOpen, Crown, ChevronDown, 
  X, TrendingUp, CheckCircle2, ArrowRight, Zap, PiggyBank, Target, 
  BarChart3, Moon, Sun, Rocket, ArrowUpDown, Filter, Plus, Trash2, 
  AlertTriangle, History, ShieldCheck, PieChart, Database, RefreshCw,
  Landmark, WifiOff
} from 'lucide-react';

// --- FIREBASE IMPORTS ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, onSnapshot, writeBatch } from 'firebase/firestore';

/**
 * MonthlyCashFlow App - FINAL RELEASE (Version 21)
 * Inklusive Fix für StackBlitz (Vite-kompatibel)
 */

// --- DEINE ECHTEN ZUGANGSDATEN ---
const firebaseConfig = {
  apiKey: "AIzaSyA3-UOh4tCCh5XvE_Q1cYfPw5jt0fmpBCY",
  authDomain: "monthlycashflow-1d873.firebaseapp.com",
  projectId: "monthlycashflow-1d873",
  storageBucket: "monthlycashflow-1d873.firebasestorage.app",
  messagingSenderId: "7438611894",
  appId: "1:7438611894:web:b5a016b41cb7adff3abd17",
  measurementId: "G-K7N516P1TV"
};

// --- INITIAL DATA (Seed für den ersten Start / Fallback) ---
const initialDatabase = [
  // STARTER
  { id: 'o', symbol: 'O', name: 'Realty Income', freq: 'Monatlich', risk: 'Moderat', yield: 5.2, rating: 'A', sector: 'Handel', popularity: 100, yearsPaying: 54, yearsGrowing: 26, desc: 'Der "Monthly Dividend Company" Klassiker. Besitzt über 13.000 Gewerbeimmobilien.' },
  { id: 'main', symbol: 'MAIN', name: 'Main Street Capital', freq: 'Monatlich', risk: 'Moderat', yield: 6.8, rating: 'B+', sector: 'BDC', popularity: 95, yearsPaying: 16, yearsGrowing: 13, desc: 'Führende BDC, die Eigen- und Fremdkapital an den Mittelstand verleiht.' },
  { id: 'agnc', symbol: 'AGNC', name: 'AGNC Investment', freq: 'Monatlich', risk: 'Hoch', yield: 14.5, rating: 'C', sector: 'Hypotheken', popularity: 90, yearsPaying: 15, yearsGrowing: 0, desc: 'Investiert in staatlich besicherte Hypothekenpapiere. Sehr zinssensitiv.' },
  // WOHNEN
  { id: 'avb', symbol: 'AVB', name: 'AvalonBay', freq: 'Quartalsweise', risk: 'Gering', yield: 3.8, rating: 'A', sector: 'Wohnen', popularity: 80, yearsPaying: 29, yearsGrowing: 0, desc: 'Fokus auf Luxus-Apartments in US-Küstenmetropolen.' },
  { id: 'eqr', symbol: 'EQR', name: 'Equity Residential', freq: 'Quartalsweise', risk: 'Gering', yield: 4.1, rating: 'A', sector: 'Wohnen', popularity: 78, yearsPaying: 30, yearsGrowing: 0, desc: 'Besitzt große Wohnkomplexe in urbanen Zentren.' },
  { id: 'maa', symbol: 'MAA', name: 'Mid-America Apt', freq: 'Quartalsweise', risk: 'Moderat', yield: 4.0, rating: 'B+', sector: 'Wohnen', popularity: 75, yearsPaying: 29, yearsGrowing: 14, desc: 'Konzentriert auf den "Sunbelt" der USA.' },
  { id: 'cpt', symbol: 'CPT', name: 'Camden Property', freq: 'Quartalsweise', risk: 'Moderat', yield: 3.9, rating: 'B+', sector: 'Wohnen', popularity: 70, yearsPaying: 30, yearsGrowing: 0, desc: 'Breit diversifiziertes Wohnungsportfolio.' },
  { id: 'ess', symbol: 'ESS', name: 'Essex Property', freq: 'Quartalsweise', risk: 'Moderat', yield: 3.7, rating: 'B+', sector: 'Wohnen', popularity: 65, yearsPaying: 29, yearsGrowing: 29, desc: 'Spezialist für die Westküste (Kalifornien & Seattle).' },
  { id: 'invh', symbol: 'INVH', name: 'Invitation Homes', freq: 'Quartalsweise', risk: 'Moderat', yield: 3.2, rating: 'B', sector: 'Wohnen', popularity: 72, yearsPaying: 6, yearsGrowing: 6, desc: 'Marktführer bei der Vermietung von Einfamilienhäusern.' },
  // HANDEL
  { id: 'nnn', symbol: 'NNN', name: 'National Retail', freq: 'Quartalsweise', risk: 'Moderat', yield: 5.4, rating: 'B+', sector: 'Handel', popularity: 85, yearsPaying: 34, yearsGrowing: 34, desc: 'Dividenden-Aristokrat. Vermietet Einzelhandelsflächen.' },
  { id: 'adc', symbol: 'ADC', name: 'Agree Realty', freq: 'Monatlich', risk: 'Moderat', yield: 4.9, rating: 'B+', sector: 'Handel', popularity: 88, yearsPaying: 30, yearsGrowing: 11, desc: 'Schnell wachsender "Monthly Payer".' },
  { id: 'kim', symbol: 'KIM', name: 'Kimco Realty', freq: 'Quartalsweise', risk: 'Moderat', yield: 5.1, rating: 'B', sector: 'Handel', popularity: 76, yearsPaying: 30, yearsGrowing: 0, desc: 'Besitzt offene Einkaufszentren.' },
  { id: 'frt', symbol: 'FRT', name: 'Federal Realty', freq: 'Quartalsweise', risk: 'Gering', yield: 4.3, rating: 'A-', sector: 'Handel', popularity: 74, yearsPaying: 56, yearsGrowing: 56, desc: 'König der Dividenden: Über 50 Jahre Steigerung.' },
  { id: 'reg', symbol: 'REG', name: 'Regency Centers', freq: 'Quartalsweise', risk: 'Gering', yield: 4.5, rating: 'A-', sector: 'Handel', popularity: 70, yearsPaying: 29, yearsGrowing: 0, desc: 'Spezialisiert auf Shopping-Center mit Supermärkten.' },
  { id: 'spg', symbol: 'SPG', name: 'Simon Property', freq: 'Quartalsweise', risk: 'Moderat', yield: 6.2, rating: 'B+', sector: 'Handel', popularity: 82, yearsPaying: 30, yearsGrowing: 0, desc: 'Mall-Gigant. Premium-Einkaufszentren weltweit.' },
  // LOGISTIK
  { id: 'pld', symbol: 'PLD', name: 'Prologis', freq: 'Quartalsweise', risk: 'Gering', yield: 3.1, rating: 'A+', sector: 'Logistik', popularity: 89, yearsPaying: 25, yearsGrowing: 10, desc: 'Weltgrößter Logistik-REIT. Lagerhallen weltweit.' },
  { id: 'stag', symbol: 'STAG', name: 'STAG Industrial', freq: 'Monatlich', risk: 'Moderat', yield: 4.2, rating: 'B', sector: 'Logistik', popularity: 92, yearsPaying: 12, yearsGrowing: 12, desc: 'Fokus auf "Single-Tenant" Industriehallen.' },
  { id: 'rexr', symbol: 'REXR', name: 'Rexford Industrial', freq: 'Quartalsweise', risk: 'Gering', yield: 3.3, rating: 'A-', sector: 'Logistik', popularity: 75, yearsPaying: 10, yearsGrowing: 10, desc: 'Extremer Fokus auf Südkalifornien.' },
  { id: 'cold', symbol: 'COLD', name: 'Americold Realty', freq: 'Quartalsweise', risk: 'Moderat', yield: 3.9, rating: 'B', sector: 'Logistik', popularity: 68, yearsPaying: 5, yearsGrowing: 0, desc: 'Spezialisiert auf Kühlhäuser (Cold Storage).' },
  { id: 'eigr', symbol: 'EIGR', name: 'EastGroup Prop', freq: 'Quartalsweise', risk: 'Moderat', yield: 3.0, rating: 'B+', sector: 'Logistik', popularity: 65, yearsPaying: 30, yearsGrowing: 11, desc: 'Fokus auf kleinere Verteilerzentren im Sunbelt.' },
  // TECH
  { id: 'eqix', symbol: 'EQIX', name: 'Equinix', freq: 'Quartalsweise', risk: 'Gering', yield: 2.1, rating: 'A+', sector: 'Tech', popularity: 85, yearsPaying: 9, yearsGrowing: 9, desc: 'Weltmarktführer für Rechenzentren.' },
  { id: 'dlr', symbol: 'DLR', name: 'Digital Realty', freq: 'Quartalsweise', risk: 'Moderat', yield: 3.6, rating: 'B+', sector: 'Tech', popularity: 82, yearsPaying: 19, yearsGrowing: 19, desc: 'Colocation und Interconnection weltweit.' },
  { id: 'amt', symbol: 'AMT', name: 'American Tower', freq: 'Quartalsweise', risk: 'Gering', yield: 3.2, rating: 'A', sector: 'Tech', popularity: 87, yearsPaying: 12, yearsGrowing: 12, desc: 'Besitzt Mobilfunkmasten weltweit.' },
  { id: 'cci', symbol: 'CCI', name: 'Crown Castle', freq: 'Quartalsweise', risk: 'Moderat', yield: 5.8, rating: 'B', sector: 'Tech', popularity: 78, yearsPaying: 9, yearsGrowing: 9, desc: 'Fokus auf US-Mobilfunkmasten.' },
  // GESUNDHEIT
  { id: 'well', symbol: 'WELL', name: 'Welltower', freq: 'Quartalsweise', risk: 'Gering', yield: 2.8, rating: 'A', sector: 'Gesundheit', popularity: 79, yearsPaying: 40, yearsGrowing: 0, desc: 'Seniorenwohnheime und ambulante Kliniken.' },
  { id: 'vtr', symbol: 'VTR', name: 'Ventas', freq: 'Quartalsweise', risk: 'Moderat', yield: 3.5, rating: 'B+', sector: 'Gesundheit', popularity: 75, yearsPaying: 24, yearsGrowing: 0, desc: 'Diversifiziertes Gesundheits-Portfolio.' },
  { id: 'ohi', symbol: 'OHI', name: 'Omega Health.', freq: 'Quartalsweise', risk: 'Moderat-Hoch', yield: 8.5, rating: 'B', sector: 'Gesundheit', popularity: 81, yearsPaying: 20, yearsGrowing: 0, desc: 'Spezialisiert auf Pflegeheime.' },
  { id: 'mpw', symbol: 'MPW', name: 'Medical Prop.', freq: 'Quartalsweise', risk: 'Sehr Hoch', yield: 12.0, rating: 'C-', sector: 'Gesundheit', popularity: 85, yearsPaying: 18, yearsGrowing: 0, desc: 'Finanziert Krankenhäuser.' },
  { id: 'doc', symbol: 'DOC', name: 'Healthpeak', freq: 'Quartalsweise', risk: 'Moderat', yield: 6.0, rating: 'B', sector: 'Gesundheit', popularity: 72, yearsPaying: 38, yearsGrowing: 0, desc: 'Fokus auf Labore und Ärztehäuser.' },
  // SPEZIAL & BÜRO
  { id: 'vici', symbol: 'VICI', name: 'VICI Properties', freq: 'Quartalsweise', risk: 'Moderat', yield: 5.6, rating: 'A-', sector: 'Gaming', popularity: 93, yearsPaying: 6, yearsGrowing: 6, desc: 'Besitzt Casinos wie das Caesars Palace.' },
  { id: 'glpi', symbol: 'GLPI', name: 'Gaming and Leisure', freq: 'Quartalsweise', risk: 'Moderat', yield: 6.5, rating: 'B+', sector: 'Gaming', popularity: 74, yearsPaying: 10, yearsGrowing: 0, desc: 'Besitzt regionale Casinos in den USA.' },
  { id: 'epr', symbol: 'EPR', name: 'EPR Properties', freq: 'Monatlich', risk: 'Hoch', yield: 7.8, rating: 'B-', sector: 'Freizeit', popularity: 77, yearsPaying: 26, yearsGrowing: 0, desc: 'Erlebnis-Immobilien: Kinos, Skigebiete, Topgolf.' },
  { id: 'psa', symbol: 'PSA', name: 'Public Storage', freq: 'Quartalsweise', risk: 'Gering', yield: 4.1, rating: 'A', sector: 'Storage', popularity: 76, yearsPaying: 40, yearsGrowing: 0, desc: 'Größter Self-Storage Anbieter der USA.' },
  { id: 'exr', symbol: 'EXR', name: 'Extra Space', freq: 'Quartalsweise', risk: 'Moderat', yield: 4.4, rating: 'B+', sector: 'Storage', popularity: 73, yearsPaying: 18, yearsGrowing: 13, desc: 'Zweitgrößter Self-Storage Anbieter.' },
  { id: 'irm', symbol: 'IRM', name: 'Iron Mountain', freq: 'Quartalsweise', risk: 'Gering', yield: 3.8, rating: 'A-', sector: 'Spezial', popularity: 82, yearsPaying: 13, yearsGrowing: 10, desc: 'Weltmarktführer für Aktenlagerung.' },
  { id: 'bxp', symbol: 'BXP', name: 'Boston Properties', freq: 'Quartalsweise', risk: 'Hoch', yield: 6.9, rating: 'B-', sector: 'Büro', popularity: 65, yearsPaying: 26, yearsGrowing: 0, desc: 'Premium-Bürogebäude in Top-Lagen.' },
  { id: 'are', symbol: 'ARE', name: 'Alexandria RE', freq: 'Quartalsweise', risk: 'Moderat', yield: 4.3, rating: 'B+', sector: 'Büro', popularity: 70, yearsPaying: 26, yearsGrowing: 13, desc: 'Spezialist für Labore und Life-Science.' },
  { id: 'wpc', symbol: 'WPC', name: 'W. P. Carey', freq: 'Quartalsweise', risk: 'Moderat', yield: 6.1, rating: 'B+', sector: 'Divers', popularity: 79, yearsPaying: 25, yearsGrowing: 0, desc: 'Stark diversifiziert in USA und Europa.' },
  { id: 'kil', symbol: 'KRC', name: 'Kilroy Realty', freq: 'Quartalsweise', risk: 'Hoch', yield: 7.1, rating: 'C+', sector: 'Büro', popularity: 55, yearsPaying: 27, yearsGrowing: 0, desc: 'Büroimmobilien an der Westküste.' },
  { id: 'hiw', symbol: 'HIW', name: 'Highwoods', freq: 'Quartalsweise', risk: 'Moderat', yield: 8.0, rating: 'B', sector: 'Büro', popularity: 58, yearsPaying: 29, yearsGrowing: 0, desc: 'Büros im Sunbelt.' },
  // HIGH YIELD
  { id: 'arcc', symbol: 'ARCC', name: 'Ares Capital', freq: 'Quartalsweise', risk: 'Moderat', yield: 9.2, rating: 'B+', sector: 'BDC', popularity: 89, yearsPaying: 19, yearsGrowing: 0, desc: 'Die größte BDC der Welt.' },
  { id: 'obdc', symbol: 'OBDC', name: 'Blue Owl Capital', freq: 'Quartalsweise', risk: 'Moderat', yield: 9.4, rating: 'B+', sector: 'BDC', popularity: 84, yearsPaying: 4, yearsGrowing: 4, desc: 'Kredite an große, private Unternehmen.' },
  { id: 'htgc', symbol: 'HTGC', name: 'Hercules Capital', freq: 'Quartalsweise', risk: 'Moderat-Hoch', yield: 9.8, rating: 'B', sector: 'BDC', popularity: 86, yearsPaying: 18, yearsGrowing: 0, desc: 'Finanziert Tech- und Biotech-Startups.' },
  { id: 'stwd', symbol: 'STWD', name: 'Starwood Property', freq: 'Quartalsweise', risk: 'Moderat-Hoch', yield: 9.6, rating: 'B', sector: 'Hypotheken', popularity: 83, yearsPaying: 14, yearsGrowing: 0, desc: 'Diversifizierter Finanzierer.' },
  { id: 'abr', symbol: 'ABR', name: 'Arbor Realty', freq: 'Quartalsweise', risk: 'Hoch', yield: 13.2, rating: 'C+', sector: 'Hypotheken', popularity: 81, yearsPaying: 19, yearsGrowing: 11, desc: 'Brückenfinanzierungen für Mehrfamilienhäuser.' },
  { id: 'nly', symbol: 'NLY', name: 'Annaly Capital', freq: 'Quartalsweise', risk: 'Hoch', yield: 13.5, rating: 'C', sector: 'Hypotheken', popularity: 88, yearsPaying: 26, yearsGrowing: 0, desc: 'Der größte Mortgage-REIT.' },
  { id: 'lads', symbol: 'LADR', name: 'Ladder Capital', freq: 'Quartalsweise', risk: 'Moderat', yield: 8.1, rating: 'B', sector: 'Hypotheken', popularity: 65, yearsPaying: 8, yearsGrowing: 0, desc: 'Konservative Kreditvergabe.' },
  { id: 'bxmt', symbol: 'BXMT', name: 'Blackstone Mortg.', freq: 'Quartalsweise', risk: 'Hoch', yield: 10.5, rating: 'C+', sector: 'Hypotheken', popularity: 79, yearsPaying: 10, yearsGrowing: 0, desc: 'Teil der Blackstone-Gruppe.' },
  // OTHERS
  { id: 'lamr', symbol: 'LAMR', name: 'Lamar Advertising', freq: 'Quartalsweise', risk: 'Moderat', yield: 5.0, rating: 'B', sector: 'Spezial', popularity: 68, yearsPaying: 9, yearsGrowing: 0, desc: 'Besitzt Werbetafeln (Billboards).' },
  { id: 'wy', symbol: 'WY', name: 'Weyerhaeuser', freq: 'Quartalsweise', risk: 'Moderat', yield: 3.5, rating: 'B', sector: 'Forst', popularity: 72, yearsPaying: 13, yearsGrowing: 0, desc: 'Großer Waldbesitzer.' },
  { id: 'land', symbol: 'LAND', name: 'Gladstone Land', freq: 'Monatlich', risk: 'Hoch', yield: 4.2, rating: 'C+', sector: 'Land', popularity: 69, yearsPaying: 10, yearsGrowing: 0, desc: 'Ackerland für Obst und Gemüse.' },
  { id: 'good', symbol: 'GOOD', name: 'Gladstone Comm.', freq: 'Monatlich', risk: 'Moderat', yield: 8.5, rating: 'B-', sector: 'Divers', popularity: 74, yearsPaying: 20, yearsGrowing: 0, desc: 'Industrie- und Büroimmobilien.' },
  { id: 'slg', symbol: 'SLG', name: 'SL Green', freq: 'Monatlich', risk: 'Sehr Hoch', yield: 7.5, rating: 'C-', sector: 'Büro', popularity: 60, yearsPaying: 26, yearsGrowing: 0, desc: 'Größter Bürovermieter in Manhattan.' },
];

// --- APP INITIALIZATION ---
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "monthlycashflow"; // Identifier for DB path

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isDark, setIsDark] = useState(false); 
  const [selectedReit, setSelectedReit] = useState(null);

  // --- Auth & Data State ---
  const [user, setUser] = useState(null);
  const [dbReits, setDbReits] = useState([]); 
  const [dataLoading, setDataLoading] = useState(true);
  const [authError, setAuthError] = useState(null); // Neuer State für Auth-Fehler

  // --- Premium State ---
  const [isPremium, setIsPremium] = useState(false); 
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);

  // --- Filter State ---
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState('popularity'); 
  const [sortDirection, setSortDirection] = useState('desc'); 
  const [sectorFilter, setSectorFilter] = useState('All');

  // --- Calculator State ---
  const [calcMode, setCalcMode] = useState('simple'); 
  const [invest, setInvest] = useState(500); 
  const [initialInvest, setInitialInvest] = useState(0); 
  const [yieldRate, setYieldRate] = useState(10.0); 
  const [useCompound, setUseCompound] = useState(true); 
  const [portfolioSelection, setPortfolioSelection] = useState({ 'o': true, 'agnc': true, 'main': true });
  
  // --- New TAX Calculator State ---
  const [isNet, setIsNet] = useState(false); 

  // --- Portfolio Weighting State ---
  const [portfolioWeights, setPortfolioWeights] = useState({});

  // --- PRO Calculator State ---
  const [dynamicActive, setDynamicActive] = useState(false);
  const [dynamicRules, setDynamicRules] = useState([]); 
  const [specialPayments, setSpecialPayments] = useState([]);
  
  // --- AUTH & SYNC (ROBUST) ---
  useEffect(() => {
    const initAuth = async () => { 
      try {
        await signInAnonymously(auth); 
      } catch (err) {
        console.error("Auth failed - likely disabled in console:", err);
        setAuthError(err);
        // FALLBACK: Wir tun so, als gäbe es eine DB, nutzen aber die lokale Variable
        setDbReits(initialDatabase); 
        setDataLoading(false);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // Fetch Data (Nur wenn Auth erfolgreich war)
  useEffect(() => {
    if (!user) return;
    // Wenn wir bereits im Fallback-Modus sind (authError), nichts tun
    if (authError) return; 

    const reitsCollection = collection(db, 'artifacts', appId, 'public', 'data', 'reits');
    const unsub = onSnapshot(reitsCollection, async (snapshot) => {
      if (snapshot.empty) {
        // Seeding nur versuchen, wenn wir Schreibrechte haben (auth success)
        try {
          const batch = writeBatch(db);
          initialDatabase.forEach((item) => {
            const docRef = doc(reitsCollection, item.id);
            batch.set(docRef, item);
          });
          await batch.commit();
        } catch (e) {
          console.warn("Seeding failed (rules?)", e);
          setDbReits(initialDatabase); // Fallback
        }
      } else {
        const loadedReits = snapshot.docs.map(doc => doc.data());
        setDbReits(loadedReits);
      }
      setDataLoading(false);
    }, (error) => { 
      console.error("DB Error:", error); 
      setDbReits(initialDatabase); // Fallback bei DB-Fehlern
      setDataLoading(false); 
    });
    return () => unsub();
  }, [user, authError]);

  // Derived Data
  const starterReits = useMemo(() => {
    if (dbReits.length === 0) return []; 
    return dbReits.filter(r => ['o', 'main', 'agnc'].includes(r.id));
  }, [dbReits]);

  const realDatabase = dbReits;

  // Handlers
  const addDynamicRule = () => setDynamicRules([...dynamicRules, { id: Date.now(), year: 2, rate: 2 }]);
  const updateDynamicRule = (id, field, value) => setDynamicRules(dynamicRules.map(r => r.id === id ? { ...r, [field]: Number(value) } : r));
  const removeDynamicRule = (id) => setDynamicRules(dynamicRules.filter(r => r.id !== id));

  const addSpecialPayment = () => setSpecialPayments([...specialPayments, { id: Date.now(), year: 5, amount: 1000 }]);
  const updateSpecialPayment = (id, field, value) => setSpecialPayments(specialPayments.map(p => p.id === id ? { ...p, [field]: Number(value) } : p));
  const removeSpecialPayment = (id) => setSpecialPayments(specialPayments.filter(p => p.id !== id));

  // Initialize weights
  useEffect(() => {
    if (calcMode === 'portfolio') {
      const selectedIds = Object.keys(portfolioSelection).filter(id => portfolioSelection[id]);
      const newWeights = { ...portfolioWeights };
      let changed = false;
      selectedIds.forEach(id => {
        if (newWeights[id] === undefined) { newWeights[id] = 50; changed = true; }
      });
      if (changed) setPortfolioWeights(newWeights);
    }
  }, [portfolioSelection, calcMode]);

  // --- Logic: Calculator ---
  const calculationResult = useMemo(() => {
    let effectiveYield = yieldRate;
    
    if (calcMode === 'portfolio') {
      const reitsToUse = isPremium ? realDatabase : starterReits;
      const selected = reitsToUse.filter(r => portfolioSelection[r.id]);
      
      if (selected.length > 0) {
        if (isPremium) {
          let totalWeight = 0;
          let weightedSum = 0;
          selected.forEach(r => {
            const weight = portfolioWeights[r.id] || 0;
            totalWeight += weight;
            weightedSum += weight * r.yield;
          });
          effectiveYield = totalWeight > 0 ? weightedSum / totalWeight : 0;
        } else {
          effectiveYield = selected.reduce((acc, curr) => acc + curr.yield, 0) / selected.length;
        }
      } else {
        effectiveYield = 0;
      }
    }

    const monthlyYieldRate = effectiveYield / 100 / 12;
    const steps = [];
    const checkpoints = [1, 6, 12, 24, 60, 120, 240, 360, 600]; 
    let currentCapital = Number(initialInvest);
    let currentMonthlyInvest = Number(invest);
    let breakEvenData = null; 
    let yearDividends = 0; 

    const TAX_ALLOWANCE = 1000;
    const TAX_RATE = 0.26375; 

    for (let month = 1; month <= 600; month++) {
      const year = Math.ceil(month / 12);
      
      if ((month - 1) % 12 === 0) yearDividends = 0;

      if (month > 1 && (month - 1) % 12 === 0) {
         const applicableRules = dynamicRules.filter(r => r.year <= year);
         if (applicableRules.length > 0) {
            applicableRules.sort((a, b) => b.year - a.year);
            const activeRule = applicableRules[0];
            currentMonthlyInvest *= (1 + (activeRule.rate / 100));
         }
      }
      
      if ((month - 1) % 12 === 0) {
         const yearlyPayments = specialPayments.filter(p => p.year === year);
         yearlyPayments.forEach(p => currentCapital += Number(p.amount));
      }
      
      currentCapital += currentMonthlyInvest;
      
      const grossDividend = currentCapital * monthlyYieldRate;
      
      let netDividend = grossDividend;
      if (isNet) {
        const remainingAllowance = Math.max(0, TAX_ALLOWANCE - yearDividends);
        let taxableAmount = 0;
        if (grossDividend > remainingAllowance) taxableAmount = grossDividend - remainingAllowance;
        const tax = taxableAmount * TAX_RATE;
        netDividend = grossDividend - tax;
      }
      
      yearDividends += grossDividend; 

      if (useCompound) currentCapital += netDividend;
      
      const dividendToCompare = isNet ? netDividend : grossDividend;
      
      if (!breakEvenData && dividendToCompare >= currentMonthlyInvest && currentMonthlyInvest > 0) {
         breakEvenData = { month, year, dividend: dividendToCompare, invest: currentMonthlyInvest };
      }
      
      if (checkpoints.includes(month)) {
        steps.push({ label: month < 12 ? `${month} Mon` : `${year} J`, months: month, value: currentCapital, dividend: dividendToCompare, isBreakEven: false });
      }
    }

    if (breakEvenData && isPremium) {
       const beStep = { label: `${breakEvenData.year} J ${breakEvenData.month % 12} M`, months: breakEvenData.month, value: 0, dividend: breakEvenData.dividend, isBreakEven: true, investAtMoment: breakEvenData.invest };
       const idx = steps.findIndex(s => s.months > breakEvenData.month);
       if (idx === -1) steps.push(beStep); else steps.splice(idx, 0, beStep);
    }
    return { steps, effectiveYield, breakEvenData };
  }, [invest, initialInvest, yieldRate, useCompound, calcMode, portfolioSelection, isPremium, dynamicRules, specialPayments, portfolioWeights, realDatabase, starterReits, isNet]);

  // --- Logic: Finder ---
  const visibleFinderReits = useMemo(() => {
    const source = isPremium ? realDatabase : starterReits;
    let result = [...source];

    if (isPremium) {
      if (sectorFilter !== 'All') result = result.filter(r => r.sector === sectorFilter);
      if (searchTerm) {
        const lower = searchTerm.toLowerCase();
        result = result.filter(r => r.name.toLowerCase().includes(lower) || r.symbol.toLowerCase().includes(lower));
      }
      
      result.sort((a, b) => {
        let valA, valB;
        if (sortKey === 'popularity') { valA = a.popularity; valB = b.popularity; }
        else if (sortKey === 'yield') { valA = a.yield; valB = b.yield; }
        else if (sortKey === 'risk') {
           const riskMap = { 'Gering': 1, 'Moderat': 2, 'Moderat-Hoch': 3, 'Hoch': 4, 'Sehr Hoch': 5 };
           valA = riskMap[a.risk]; valB = riskMap[b.risk];
        } else { return 0; }
        if (sortDirection === 'asc') return valA - valB;
        return valB - valA;
      });
    }
    return result;
  }, [isPremium, searchTerm, sortKey, sortDirection, sectorFilter, realDatabase, starterReits]);

  const sectors = ['All', ...new Set(realDatabase.map(r => r.sector))].sort();

  // --- Handlers ---
  const formatEUR = (val) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(val);
  const handlePurchaseAttempt = () => setShowPaymentModal(true);
  const handlePurchaseSimulation = () => {
    setIsPurchasing(true);
    setTimeout(() => { setIsPurchasing(false); setIsPremium(true); setShowPaymentModal(false); setPurchaseSuccess(true); setTimeout(() => setActiveTab('home'), 50); setTimeout(() => setPurchaseSuccess(false), 8000); }, 2500);
  };
  const toggleSortDirection = () => setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');

  // --- Home Teaser ---
  const homeTeaserData = useMemo(() => {
    if (starterReits.length < 3) return { yield: '0.00', m12: 0, m360: 0 };
    const r = (starterReits.reduce((acc, c) => acc + c.yield, 0) / starterReits.length) / 100 / 12;
    const calc = (m) => 250 * ((Math.pow(1 + r, m) - 1) / r) * r;
    return { yield: (r*1200).toFixed(2), m12: calc(12), m360: calc(360) };
  }, [starterReits]);

  return (
    <div className={`min-h-screen ${isDark ? 'dark' : ''} bg-slate-200 dark:bg-slate-900 flex items-center justify-center font-sans sm:p-4 text-slate-900 dark:text-white`}>
      <div className="w-full max-w-[420px] bg-slate-50 dark:bg-slate-900 h-[100dvh] sm:h-[800px] sm:rounded-[32px] shadow-2xl flex flex-col overflow-hidden relative border border-slate-300 dark:border-slate-700">
        
        <Header isPremium={isPremium}/>

        <main className="flex-1 overflow-y-auto pb-24 scroll-smooth hide-scrollbar bg-slate-50 dark:bg-slate-900">
          
          {authError && (
             <div className="flex items-start gap-2 p-3 bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-200 text-xs">
               <WifiOff size={14} className="shrink-0 mt-0.5"/>
               <div>
                 <strong>Offline-Modus aktiv</strong>
                 <br/>Datenbank nicht erreichbar. Bitte aktiviere 'Anonymous Auth' im Firebase Dashboard.
               </div>
             </div>
          )}

          {dataLoading && !authError && (
             <div className="flex items-center justify-center p-4 bg-slate-100 dark:bg-slate-800 rounded-b-2xl animate-pulse text-xs text-slate-500">
               <Database size={14} className="mr-2 animate-spin"/>
               Verbinde mit Börsen-Datenbank...
             </div>
          )}

          {purchaseSuccess && (
            <div className="m-3 p-3 rounded-xl bg-emerald-50 border border-emerald-100 dark:bg-emerald-900 flex items-start gap-3 animate-in fade-in">
              <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <div className="flex-1"><h3 className="text-xs font-bold text-slate-900 dark:text-white">Premium Aktiv!</h3><p className="text-[10px] text-slate-500 dark:text-gray-400">Alle Features freigeschaltet.</p></div>
            </div>
          )}

          {/* HOME */}
          {activeTab === 'home' && (
            <div className="p-4 space-y-6 animate-in slide-in-from-bottom-4">
              <div className="flex justify-between items-center p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm">
                <div className="flex items-center gap-2">
                  {isDark ? <Moon size={18} className="text-amber-300"/> : <Sun size={18} className="text-amber-500"/>}
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Dunkelmodus</span>
                </div>
                <button onClick={() => setIsDark(!isDark)} className={`w-12 h-7 rounded-full transition-colors relative ${isDark ? 'bg-indigo-600' : 'bg-slate-200'}`}><div className={`w-5 h-5 bg-white rounded-full shadow absolute top-1 transition-all ${isDark ? 'left-6' : 'left-1'}`}></div></button>
              </div>

              <div className="text-center py-4">
                <h2 className="text-2xl font-extrabold mb-2">Lass dein Geld<br/>für dich arbeiten.</h2>
                <p className="text-sm text-slate-500 dark:text-gray-400 max-w-[280px] mx-auto">Passives Einkommen durch REITs: Starte klein, profitiere lebenslang.</p>
              </div>

              {/* Starter Pack Card */}
              <div className="bg-white dark:bg-slate-800 rounded-3xl p-1 shadow-md border border-slate-100 dark:border-slate-700 overflow-hidden relative group">
                <div className="bg-slate-900 dark:bg-gray-900 p-5 pb-8 relative rounded-t-[20px]">
                   <div className="flex justify-between items-start">
                     <div><span className="inline-block px-2 py-0.5 rounded bg-amber-400 text-[10px] font-bold text-slate-900 mb-2">STARTER PAKET</span><h3 className="text-white font-bold text-lg">Mix: Realty Income + MAIN + AGNC</h3><p className="text-slate-400 text-xs mt-1">Sparrate: 250 € mtl.</p></div>
                     <BarChart3 className="text-amber-400 opacity-80" size={24}/>
                   </div>
                </div>
                <div className="-mt-4 bg-white dark:bg-slate-800 rounded-t-3xl p-5 relative z-10 grid gap-6">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center shrink-0"><span className="text-xl">🎬</span></div>
                      <div className="flex-1">
                        <div className="flex justify-between items-baseline">
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Nach 1 Jahr</span>
                          <span className="text-base font-bold text-slate-900 dark:text-emerald-300">{formatEUR(homeTeaserData.m12)} /Mo</span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-gray-400 mt-0.5">Zahlt dein <strong>Netflix-Abo</strong>.</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center shrink-0"><span className="text-xl">🏝️</span></div>
                      <div className="flex-1">
                        <div className="flex justify-between items-baseline">
                          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase">Nach 30 Jahren</span>
                          <span className="text-xl font-bold text-slate-900 dark:text-emerald-300">{formatEUR(homeTeaserData.m360)} /Mo</span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-gray-400 mt-0.5">Zusatzeinkommen für <strong>Rente</strong>.</p>
                      </div>
                   </div>
                   <button onClick={() => {setInvest(250); setYieldRate(10); setCalcMode('simple'); setActiveTab('calculator');}} className="w-full py-3 mt-2 rounded-xl bg-slate-900 dark:bg-slate-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg">Jetzt selbst berechnen <ArrowRight size={16}/></button>
                </div>
              </div>
            </div>
          )}

          {/* CALCULATOR */}
          {activeTab === 'calculator' && (
             <div className="p-4 animate-in slide-in-from-right-4">
                <h2 className="text-xl font-bold mb-4">Zeit-Rechner <span className="text-amber-500">{isPremium && 'Pro'}</span></h2>
                
                <div className="flex bg-slate-200 dark:bg-slate-700 p-1 rounded-xl mb-6">
                   <button onClick={() => setCalcMode('simple')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${calcMode === 'simple' ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-300'}`}>Einfach</button>
                   <button onClick={() => setCalcMode('portfolio')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${calcMode === 'portfolio' ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-300'}`}>Echtes Portfolio</button>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 mb-6 space-y-5">
                   <div><div className="flex justify-between mb-2"><label className="text-xs font-bold text-slate-500 dark:text-slate-300 uppercase flex items-center gap-1"><PiggyBank size={12}/> Startkapital</label><span className="text-sm font-bold bg-slate-100 dark:bg-slate-900 px-2 rounded text-slate-900 dark:text-white">{initialInvest} €</span></div><input type="range" min="0" max="50000" step="500" value={initialInvest} onChange={(e) => setInitialInvest(Number(e.target.value))} className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-slate-500"/></div>
                   <div><div className="flex justify-between mb-2"><label className="text-xs font-bold text-slate-500 dark:text-slate-300 uppercase flex items-center gap-1"><Target size={12}/> Mtl. Sparrate</label><span className="text-sm font-bold bg-slate-100 dark:bg-slate-900 px-2 rounded text-slate-900 dark:text-white">{invest} €</span></div><input type="range" min="0" max="2500" step="25" value={invest} onChange={(e) => setInvest(Number(e.target.value))} className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-slate-900 dark:accent-gray-200"/></div>
                   
                   {calcMode === 'simple' ? (
                      <div><div className="flex justify-between mb-2"><label className="text-xs font-bold text-slate-500 dark:text-slate-300 uppercase flex items-center gap-1"><Zap size={12}/> Ø Rendite</label><span className="text-sm font-bold bg-slate-100 dark:bg-slate-900 px-2 rounded text-amber-600 dark:text-amber-400">{yieldRate} %</span></div><input type="range" min="1" max="15" step="0.1" value={yieldRate} onChange={(e) => setYieldRate(Number(e.target.value))} className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-400"/></div>
                   ) : (
                      <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Wähle aus {isPremium ? '53' : '3'} REITs:</label>
                        <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto pr-1 border rounded-lg p-2 dark:border-slate-700">
                           {(isPremium ? realDatabase : starterReits).map(r => (
                              <div key={r.id} onClick={() => setPortfolioSelection(prev => ({...prev, [r.id]: !prev[r.id]}))} className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer ${portfolioSelection[r.id] ? 'bg-slate-50 dark:bg-slate-700 border-slate-400' : 'border-slate-100 dark:border-slate-700 opacity-60'}`}>
                                 <div className="flex items-center gap-2"><div className={`w-4 h-4 rounded border flex items-center justify-center ${portfolioSelection[r.id] ? 'bg-slate-900 dark:bg-gray-200' : 'border-slate-300'}`}>{portfolioSelection[r.id] && <CheckCircle2 size={10} className="text-white dark:text-slate-900"/>}</div><span className="text-xs font-medium">{r.name}</span></div>
                                 <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{r.yield}%</span>
                              </div>
                           ))}
                        </div>
                        
                        {isPremium && (
                          <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-200 dark:border-slate-700">
                            <div className="flex items-center gap-2 mb-3"><PieChart size={14} className="text-slate-500 dark:text-slate-300"/><span className="text-xs font-bold text-slate-600 dark:text-slate-300">Sparrate verteilen</span></div>
                            {Object.keys(portfolioSelection).filter(id => portfolioSelection[id]).map(id => {
                              const reit = realDatabase.find(r => r.id === id) || starterReits.find(r => r.id === id);
                              if (!reit) return null;
                              const totalWeight = Object.keys(portfolioSelection).filter(k => portfolioSelection[k]).reduce((acc, k) => acc + (portfolioWeights[k] || 0), 0);
                              const weight = portfolioWeights[id] || 0;
                              const share = totalWeight > 0 ? weight / totalWeight : 0;
                              const amount = share * invest;
                              return (
                                <div key={id} className="mb-3 last:mb-0">
                                  <div className="flex justify-between text-[10px] mb-1"><span className="font-semibold text-slate-700 dark:text-slate-300">{reit.name}</span><span className="font-bold text-slate-900 dark:text-white">{formatEUR(amount)}</span></div>
                                  <input type="range" min="0" max="100" value={weight} onChange={(e) => setPortfolioWeights({...portfolioWeights, [id]: Number(e.target.value)})} className="w-full h-1.5 bg-slate-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer accent-slate-900 dark:accent-emerald-400"/>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <div className="text-right text-[10px] text-slate-400">Ø Rendite (gewichtet): <span className="font-bold text-slate-900 dark:text-white">{calculationResult.effectiveYield.toFixed(2)}%</span></div>
                      </div>
                   )}

                   <div className="flex items-center justify-between pt-2 border-t border-slate-50 dark:border-slate-700"><div className="flex flex-col"><span className="text-sm font-bold">Zinseszins nutzen?</span><span className="text-[10px] text-slate-400 dark:text-slate-500">Aktiv: Reinvestieren. Inaktiv: Gewinne auszahlen.</span></div><button onClick={() => setUseCompound(!useCompound)} className={`w-12 h-7 rounded-full transition-colors relative ${useCompound ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-600'}`}><div className={`w-5 h-5 bg-white rounded-full shadow absolute top-1 transition-all ${useCompound ? 'left-6' : 'left-1'}`}></div></button></div>
                </div>

                {isPremium ? (
                  <div className="rounded-2xl p-5 mb-6 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 transition-all">
                     <div className="flex items-center gap-2 mb-4"><Rocket size={18} className="text-indigo-600 dark:text-indigo-400"/><h3 className="font-bold text-sm text-slate-900 dark:text-white">Profi-Szenarien</h3></div>
                     
                     <div className="mb-6">
                        <div className="flex items-center justify-between mb-2"><span className="text-xs font-bold text-slate-600 dark:text-gray-400">Dynamische Sparrate (Erhöhungen)</span><button onClick={addDynamicRule} className="p-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-600 rounded hover:bg-indigo-200"><Plus size={14}/></button></div>
                        {dynamicRules.map(r => (
                           <div key={r.id} className="flex gap-2 mb-2 items-center">
                              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded border dark:border-slate-700 w-24"><span className="text-[10px] text-slate-400">Ab Jahr</span><input type="number" min="2" value={r.year} onChange={e => updateDynamicRule(r.id, 'year', e.target.value)} className="w-full text-xs bg-transparent outline-none font-bold text-slate-900 dark:text-white"/></div>
                              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded border dark:border-slate-700 flex-1"><span className="text-[10px] text-slate-400">+ %</span><input type="number" min="0.1" step="0.1" value={r.rate} onChange={e => updateDynamicRule(r.id, 'rate', e.target.value)} className="w-full text-xs bg-transparent outline-none font-bold text-slate-900 dark:text-white"/></div>
                              <button onClick={() => removeDynamicRule(r.id)} className="text-red-400"><Trash2 size={14}/></button>
                           </div>
                        ))}
                        {dynamicRules.length === 0 && <p className="text-[10px] text-slate-400 italic">Keine jährlichen Erhöhungen aktiv.</p>}
                     </div>

                     <div>
                        <div className="flex items-center justify-between mb-2"><span className="text-xs font-bold text-slate-600 dark:text-gray-400">Sonderzahlungen (Einmalig)</span><button onClick={addSpecialPayment} className="p-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-600 rounded hover:bg-indigo-200"><Plus size={14}/></button></div>
                        {specialPayments.map(p => (
                           <div key={p.id} className="flex gap-2 mb-2 items-center">
                              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded border dark:border-slate-700 w-24"><span className="text-[10px] text-slate-400">Im Jahr</span><input type="number" min="1" value={p.year} onChange={e => updateSpecialPayment(p.id, 'year', e.target.value)} className="w-full text-xs bg-transparent outline-none font-bold text-slate-900 dark:text-white"/></div>
                              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded border dark:border-slate-700 flex-1"><span className="text-[10px] text-slate-400">€</span><input type="number" min="0" value={p.amount} onChange={e => updateSpecialPayment(p.id, 'amount', e.target.value)} className="w-full text-xs bg-transparent outline-none font-bold text-slate-900 dark:text-white"/></div>
                              <button onClick={() => removeSpecialPayment(p.id)} className="text-red-400"><Trash2 size={14}/></button>
                           </div>
                        ))}
                        {specialPayments.length === 0 && <p className="text-[10px] text-slate-400 italic">Keine Sonderzahlungen definiert.</p>}
                     </div>
                  </div>
                ) : (
                  <div className="mt-8 p-4 bg-slate-900 dark:bg-slate-700 rounded-xl text-center relative overflow-hidden mb-6">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/20 rounded-full blur-2xl"></div>
                      <Crown className="inline-block text-amber-400 mb-2" size={20}/>
                      <h4 className="text-white dark:text-gray-100 font-bold text-sm">Das Leben ist nicht linear?</h4>
                      <p className="text-slate-400 dark:text-gray-400 text-xs mt-1 mb-3">Wann ist der Break-Even erreicht? Der Punkt, ab dem du keine Einzahlung mehr brauchst! <br/>In Premium kannst du komplexe Einzahlungen (Erbe, 13. Gehalt) planen und den Break-Even **exakt** bestimmen.</p>
                      <button onClick={() => setActiveTab('premium')} className="text-amber-400 text-xs font-bold underline hover:text-amber-300">Zum Premium-Bereich</button>
                  </div>
                )}

                <div className="space-y-3">
                   <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Ergebnis Zeitstrahl</h3>
                   {calculationResult.steps.map((step, idx) => (
                      <div key={idx} className={`rounded-xl p-3 px-4 flex items-center justify-between border shadow-sm relative overflow-hidden ${step.isBreakEven ? 'bg-amber-100 border-amber-300 dark:bg-amber-900/60 dark:border-amber-600 scale-105 my-4 z-10' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700'}`}>
                         {step.isBreakEven && <div className="absolute top-0 right-0 bg-amber-400 text-slate-900 text-[9px] font-bold px-2 py-0.5 rounded-bl-lg">MAGISCHER MOMENT</div>}
                         <div className="w-24"><div className={`font-bold text-sm ${step.isBreakEven ? 'text-amber-900 dark:text-amber-100' : 'text-slate-700 dark:text-gray-300'}`}>{step.label}</div>{step.isBreakEven && <div className="text-[9px] text-amber-700 dark:text-amber-300 font-medium">Dividende &gt; Sparrate</div>}</div>
                         <div className="text-right"><div className="text-[10px] text-slate-400 uppercase">Mtl. Dividende {isNet && '(Netto)'}</div><div className={`text-base font-bold ${step.isBreakEven ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-600 dark:text-emerald-300'}`}>{formatEUR(step.dividend)}</div></div>
                         <div className="text-right pl-4 border-l border-slate-200 dark:border-slate-600 w-28 hidden sm:block"><div className="text-[10px] text-slate-400 uppercase">Depotwert</div>{step.isBreakEven ? <div className="text-xs font-bold text-amber-800 dark:text-amber-200">Freiheit!</div> : <div className="text-xs font-medium dark:text-gray-200">{formatEUR(step.value)}</div>}</div>
                      </div>
                   ))}
                </div>
                
                {/* NET TAX TOGGLE (Small Bottom Right) */}
                <div className="mt-4 flex justify-end items-center gap-2">
                  <span className="text-[10px] text-slate-400 dark:text-gray-500 text-right leading-tight">Berechnung abzgl. Steuern (26,375%)<br/>und 1000€ Freibetrag</span>
                  <button onClick={() => setIsNet(!isNet)} className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isNet ? 'bg-slate-800 dark:bg-slate-200 border-slate-800 dark:border-slate-200' : 'border-slate-400'}`}>
                    {isNet && <CheckCircle2 size={12} className="text-white dark:text-slate-900"/>}
                  </button>
                </div>
             </div>
          )}

          {/* FINDER */}
          {activeTab === 'finder' && (
             <div className="p-4 animate-in slide-in-from-right-4">
                <div className="flex justify-between items-end mb-4">
                  <div><h2 className="text-xl font-bold">REIT Finder</h2><p className="text-xs text-slate-500 dark:text-gray-400">{isPremium ? `${visibleFinderReits.length} Werte gefunden` : 'Die 3 beliebtesten Starter-Werte.'}</p></div>
                  {isPremium && <div className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 rounded text-[9px] text-green-700 dark:text-green-400"><RefreshCw size={10} className={dataLoading ? "animate-spin" : ""}/> <span>Live-DB</span></div>}
                </div>
                {isPremium && (
                  <div className="mb-4 space-y-3">
                    <div className="relative"><Search className="absolute left-3 top-2.5 text-slate-400" size={16}/><input type="text" placeholder="Suche..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-white dark:bg-slate-800 pl-10 pr-4 py-2 rounded-xl text-sm border border-slate-100 dark:border-slate-700 outline-none focus:ring-2 focus:ring-amber-400 dark:text-white"/></div>
                    <div className="flex gap-2">
                      <div className="relative flex-1"><Filter className="absolute left-3 top-2.5 text-slate-400" size={14}/><select value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)} className="w-full appearance-none bg-white dark:bg-slate-800 pl-9 pr-4 py-2 rounded-xl text-sm border border-slate-100 dark:border-slate-700 outline-none focus:ring-2 focus:ring-amber-400 text-slate-700 dark:text-gray-300">{sectors.map(sec => <option key={sec} value={sec}>{sec === 'All' ? 'Alle Kategorien' : sec}</option>)}</select><ChevronDown className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={14}/></div>
                      <div className="relative flex-1">
                        <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} className="w-full appearance-none bg-white dark:bg-slate-800 pl-4 pr-10 py-2 rounded-xl text-sm border border-slate-100 dark:border-slate-700 outline-none focus:ring-2 focus:ring-amber-400 text-slate-700 dark:text-gray-300">
                          <option value="popularity">❤️ Beliebtheit</option>
                          <option value="yield">💰 Dividende</option>
                          <option value="risk">🛡️ Risiko</option>
                        </select>
                        <button onClick={toggleSortDirection} className="absolute right-2 top-2 p-1 text-slate-400 hover:text-slate-600 rounded">
                          <ArrowUpDown size={14} className={`transition-transform duration-200 ${sortDirection === 'asc' ? 'rotate-180' : ''}`} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                <div className="space-y-3 pb-8">
                  {visibleFinderReits.map((reit) => (
                    <button key={reit.id} onClick={() => setSelectedReit(reit)} className="w-full bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between group active:scale-[0.98] transition-all relative overflow-hidden">
                      <div className={`absolute left-0 top-0 bottom-0 w-1 ${reit.rating.includes('A') ? 'bg-emerald-500' : reit.rating.includes('C') ? 'bg-red-500' : 'bg-amber-500'}`}></div>
                      <div className="flex items-center gap-3 text-left pl-2 overflow-hidden">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-700 dark:text-gray-300 text-xs border border-slate-200 dark:border-slate-600 shadow-sm shrink-0">{reit.symbol}</div>
                        <div className="min-w-0"><div className="font-bold text-slate-900 dark:text-white text-sm truncate">{reit.name}</div><div className="text-[10px] text-slate-500 dark:text-gray-400 mt-0.5 truncate">{isPremium ? `${reit.sector} • ${reit.freq}` : reit.freq}</div></div>
                      </div>
                      <div className="text-right mr-2 shrink-0"><div className="text-[10px] text-slate-400 dark:text-gray-500">Rendite</div><div className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{reit.yield}%</div></div>
                    </button>
                  ))}
                </div>
                {!isPremium && (<div className="mt-6 border border-amber-100 bg-gradient-to-br from-amber-50 dark:from-slate-700 to-white dark:to-slate-800 p-5 rounded-2xl relative overflow-hidden"><div className="relative z-10"><h3 className="font-bold text-amber-900 dark:text-amber-400 mb-1 flex items-center gap-2"><Crown size={16}/> Nur in Premium</h3><p className="text-xs text-amber-800/80 dark:text-gray-300 mb-4">50+ geprüfte REITs, Suche & Filter.</p><button onClick={handlePurchaseAttempt} className="w-full py-2 bg-amber-400 hover:bg-amber-500 text-slate-900 text-xs font-bold rounded-lg transition-colors">Premium entdecken</button></div></div>)}
             </div>
          )}

          {/* LEARN */}
          {activeTab === 'learn' && (
            <div className="p-4 animate-in slide-in-from-right-4 space-y-4">
              <h2 className="text-xl font-bold mb-2">Wissen & Strategien</h2>
              
              <div className="bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100 dark:border-emerald-800 rounded-xl p-4 shadow-sm">
                <h3 className="font-bold text-emerald-900 dark:text-emerald-100 text-sm mb-2 flex items-center gap-2">
                  <TrendingUp size={16} className="text-emerald-600 dark:text-emerald-400"/> 
                  Die Chancen (Motivation)
                </h3>
                <div className="text-xs text-emerald-900 dark:text-emerald-100 leading-relaxed space-y-1">
                  <p>• <strong>Cashflow:</strong> Geld aufs Konto, egal wo der Kurs steht.</p>
                  <p>• <strong>Break-Even:</strong> Wenn Dividenden deine Kosten decken.</p>
                  <p>• <strong>Inflationsschutz:</strong> Mieten steigen mit.</p>
                </div>
              </div>

              <DetailsItem title="Der Break-Even Moment">
                <span className="font-bold text-emerald-700 dark:text-emerald-400">Das ist der Punkt, an dem deine monatlichen Dividenden höher sind als deine Einzahlung. Ab hier wächst dein Depot von alleine schneller als du sparen kannst.</span>
                <br/><br/>
                <strong>Tipp:</strong> Nutze Sonderzahlungen (z.B. Weihnachtsgeld) oder dynamische Erhöhungen, um diesen Punkt Jahre früher zu erreichen.
                <br/><br/>
                <span className="text-indigo-500 dark:text-indigo-400 font-bold cursor-pointer" onClick={() => setActiveTab('calculator')}>&rarr; Im Pro-Rechner simulieren</span>
              </DetailsItem>

              <DetailsItem title="Steuern & Freibetrag">
                <div className="space-y-2">
                  <div className="flex items-center gap-2"><Landmark size={14} className="text-slate-400"/><span className="font-bold">1.000 € Freibetrag</span></div>
                  <p>In Deutschland sind 1.000 € (Singles) bzw. 2.000 € (Verheiratete) an Kapitalerträgen pro Jahr <strong>steuerfrei</strong>. Richte dafür einen Freistellungsauftrag bei deinem Broker ein.</p>
                  <div className="h-px bg-slate-200 dark:bg-slate-700 my-2"></div>
                  <div className="flex items-center gap-2"><PieChart size={14} className="text-slate-400"/><span className="font-bold">Abgeltungssteuer</span></div>
                  <p>Alles über dem Freibetrag wird pauschal mit <strong>25% + Solidaritätszuschlag</strong> (insg. ca. 26,375%) versteuert. Kirchensteuer kommt ggf. dazu.</p>
                </div>
              </DetailsItem>

              <DetailsItem title="Was ist überhaupt ein REIT?">Ein <strong>Real Estate Investment Trust</strong> ist ein Unternehmen, das Immobilien besitzt, verwaltet oder finanziert. <br/><br/>Der Clou: Sie müssen 90% ihres steuerpflichtigen Gewinns an die Aktionäre ausschütten. Deshalb sind die Dividenden oft viel höher als bei normalen Aktien.</DetailsItem>
              <DetailsItem title="Die 'Allianz'-Kombi-Strategie">Du willst nicht nur US-Immobilien? Clever! Viele Profis mischen REITs (monatlich) mit starken deutschen Dividendenzahlern wie der <strong>Allianz</strong> (zahlt 1x jährlich im Mai).<br/><br/>So hast du einen Grundstrom durch die REITs und einen riesigen "Bonus" im Mai für den Sommerurlaub.</DetailsItem>
              <DetailsItem title="ETF vs. Einzel-REIT?">In dieser App zeigen wir dir Einzel-REITs für maximalen Cashflow. Es gibt aber auch Sammelkörbe wie den <strong>Vanguard Real Estate ETF (VNQ)</strong>.<br/><br/>• <strong>ETF:</strong> Sicherer, weil gestreut. Weniger Arbeit. Etwas weniger Rendite (~3-4%).<br/>• <strong>Einzel-REIT:</strong> Höhere Rendite möglich (5-10%). Mehr Risiko. Macht aber mehr Spaß beim Dividenden-Sammeln.</DetailsItem>
              <DetailsItem title="Der Zinseszins-Turbo">Albert Einstein nannte ihn das "achte Weltwunder". Wenn du deine Dividenden nicht ausgibst, sondern sofort neue Anteile kaufst, bekommst du auf diese neuen Anteile wieder Dividenden. Die Kurve verläuft dann nicht gerade, sondern biegt sich steil nach oben (exponentiell).</DetailsItem>
              
              <div className="mt-8 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                <div className="flex items-start gap-2 text-slate-400">
                  <AlertTriangle size={16} className="shrink-0 mt-0.5"/>
                  <p className="text-[10px] leading-relaxed"><strong>Wichtiger Disclaimer:</strong> Diese App dient ausschließlich zu Informations- und Bildungszwecken. Die angezeigten Daten und Berechnungen sind Simulationen und keine Garantie für zukünftige Erträge. Wir bieten keine Anlageberatung. Investitionen an der Börse sind mit Risiken verbunden, bis hin zum Totalverlust. Bitte informiere dich eigenständig oder konsultiere einen qualifizierten Finanzberater, bevor du Investitionsentscheidungen triffst.</p>
                </div>
              </div>
            </div>
          )}

          {/* PREMIUM */}
          {activeTab === 'premium' && (
            <div className="p-4 animate-in slide-in-from-right-4">
              <div className="bg-slate-900 dark:bg-slate-800 rounded-[28px] p-6 text-white shadow-2xl relative overflow-hidden min-h-[400px] flex flex-col">
                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/20 rounded-full blur-[60px] pointer-events-none"></div>
                <div className="flex items-center gap-2 mb-6"><Crown className="text-amber-400 fill-amber-400" size={24}/><span className="font-bold tracking-widest text-sm text-amber-100">PREMIUM</span></div>
                <h2 className="text-2xl font-bold mb-2">Werde finanziell<br/>unabhängig.</h2>
                <ul className="space-y-4 mb-auto mt-8">
                   <li className="flex gap-3 text-sm"><CheckCircle2 className="text-amber-400 shrink-0" size={18}/><span><strong>50+ REIT Datenbank:</strong> Mit Suche, Filter & Risiko-Rating</span></li>
                   <li className="flex gap-3 text-sm"><CheckCircle2 className="text-amber-400 shrink-0" size={18}/><span><strong>Profi-Rechner:</strong> Break-Even, Szenarien, Verteilung der Invest. & Steuer-Check</span></li>
                </ul>
                <div className="mt-8 pt-6 border-t border-white/10">
                   {isPremium ? (
                     <div className="text-center"><CheckCircle2 size={24} className="text-emerald-400 mx-auto mb-2"/><span className="text-lg font-bold text-emerald-400">Freigeschaltet!</span></div>
                   ) : (
                    <>
                      <div className="flex justify-between items-end mb-4"><span className="text-3xl font-bold text-amber-400">4,99 €</span><span className="text-xs text-slate-400 mb-1">EINMALIG</span></div>
                      <button onClick={handlePurchaseAttempt} className="w-full py-3 rounded-xl bg-amber-400 text-slate-900 font-bold hover:bg-amber-300 shadow-lg">Jetzt freischalten</button>
                    </>
                   )}
                </div>
              </div>
            </div>
          )}
        </main>

        {selectedReit && (
          <div className="absolute inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 dark:bg-black/70 backdrop-blur-[2px] p-2 sm:p-4">
            <div className="bg-white dark:bg-slate-800 w-full rounded-2xl shadow-xl overflow-hidden animate-in slide-in-from-bottom-10">
               <div className="bg-slate-50 dark:bg-slate-700 p-4 border-b border-slate-100 dark:border-slate-600 flex justify-between items-start">
                  <div><span className="text-[10px] font-bold bg-slate-200 dark:bg-slate-600 px-2 py-0.5 rounded uppercase">{selectedReit.symbol}</span><h3 className="text-lg font-bold mt-1">{selectedReit.name}</h3><p className="text-xs text-slate-500">{selectedReit.sector}</p></div>
                  <button onClick={() => setSelectedReit(null)} className="p-1 bg-slate-100 dark:bg-slate-700 rounded-full hover:bg-slate-200"><X size={16}/></button>
               </div>
               <div className="p-5 overflow-y-auto max-h-[60vh]">
                  <div className="flex gap-4 mb-4 text-center">
                     <div className="flex-1 p-2 bg-emerald-50 dark:bg-emerald-900/50 rounded-lg border border-emerald-100 dark:border-emerald-700"><div className="text-[10px] text-emerald-800 dark:text-emerald-400 uppercase font-bold">Rendite</div><div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{selectedReit.yield}%</div></div>
                     {isPremium && <div className="flex-1 p-2 bg-blue-50 dark:bg-blue-900/50 rounded-lg border border-blue-100 dark:border-blue-700"><div className="text-[10px] text-blue-800 dark:text-blue-400 uppercase font-bold">Rating</div><div className="text-lg font-bold text-blue-700 dark:text-blue-400 mt-1">{selectedReit.rating}</div></div>}
                  </div>
                  
                  <div className="space-y-4 mb-6">
                    <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-xl text-xs text-slate-600 dark:text-gray-300 leading-relaxed border border-slate-100 dark:border-slate-700"><strong>Profil:</strong> {selectedReit.desc || "Keine Detailbeschreibung verfügbar."}</div>
                    {isPremium && selectedReit.yearsPaying && (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-gray-400"><History size={14} className="text-slate-400"/><span className="font-semibold">{selectedReit.yearsPaying} Jahre</span> <span className="text-[10px]">Ausschüttung</span></div>
                        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-gray-400"><TrendingUp size={14} className="text-emerald-500"/><span className="font-semibold">{selectedReit.yearsGrowing} Jahre</span> <span className="text-[10px]">Steigerung</span></div>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-gray-500"><ShieldCheck size={14}/> Risiko-Einstufung: <span className={`font-bold ${selectedReit.risk.includes('Hoch') ? 'text-red-500' : 'text-emerald-500'}`}>{selectedReit.risk}</span></div>
                  </div>
                  <button onClick={() => setSelectedReit(null)} className="w-full py-3 rounded-xl bg-slate-900 dark:bg-slate-700 text-white font-bold text-sm">Schließen</button>
               </div>
            </div>
          </div>
        )}

        {showPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-2xl shadow-2xl p-6 animate-in zoom-in-95">
              <div className="flex justify-between mb-4"><h3 className="text-xl font-bold">Premium freischalten</h3><button onClick={() => setShowPaymentModal(false)}><X size={20}/></button></div>
              <p className="text-sm text-slate-600 dark:text-gray-400 mb-6">Simulation: 50+ REITs, Dynamik, Sonderzahlungen & Break-Even.</p>
              <button onClick={handlePurchaseSimulation} disabled={isPurchasing} className="w-full py-3 rounded-xl bg-amber-400 text-slate-900 font-bold hover:bg-amber-300">{isPurchasing ? '...' : 'Für 4,99 € kaufen'}</button>
            </div>
          </div>
        )}

        <nav className="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 p-2 pb-safe-area grid grid-cols-5 gap-1 fixed bottom-0 w-full max-w-[420px] rounded-b-[32px] z-40">
          {[ { id: 'home', icon: LayoutDashboard, label: 'Home' }, { id: 'finder', icon: Search, label: 'Finder' }, { id: 'calculator', icon: Calculator, label: 'Rechner' }, { id: 'learn', icon: BookOpen, label: 'Wissen' }, { id: 'premium', icon: Crown, label: 'Premium' } ].map((item) => (
            <button key={item.id} onClick={() => {setActiveTab(item.id); window.scrollTo({ top: 0, behavior: 'smooth' });}} className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${activeTab === item.id ? 'text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-700 font-bold scale-105' : 'text-slate-400 hover:text-slate-600'}`}>
              <item.icon size={20} strokeWidth={activeTab === item.id ? 2.5 : 2} className={activeTab === item.id && item.id === 'premium' ? 'text-amber-400 fill-amber-400' : ''} /><span className="text-[9px] mt-1">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

function Header({isPremium}) {
  return (
    <header className="bg-slate-950 dark:bg-gray-900 text-white p-4 pb-3 flex items-center justify-between shadow-lg sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-300 via-orange-400 to-amber-600 flex items-center justify-center shadow-lg"><TrendingUp className="text-slate-900 w-5 h-5" strokeWidth={3} /></div>
        <div><h1 className="text-sm font-bold tracking-wider uppercase text-slate-100 dark:text-gray-100">MonthlyCashFlow</h1><p className="text-[10px] text-slate-400 dark:text-gray-500 font-medium">Dein Weg zur Freiheit</p></div>
      </div>
      <div className="flex items-center gap-3">
        {isPremium && <div className="bg-amber-400/20 px-2 py-1 rounded-full text-[10px] font-bold text-amber-300 border border-amber-400/50 flex items-center gap-1"><Crown size={10} className="fill-amber-400"/> PREMIUM</div>}
        <div className="bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div><span className="text-[10px] text-slate-300 font-medium">Online</span></div>
      </div>
    </header>
  );
}

function DetailsItem({ title, children, isOpenDefault = false }) {
  const [isOpen, setIsOpen] = useState(isOpenDefault);
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden transition-all">
       <button onClick={() => setIsOpen(!isOpen)} className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-700">
          <span className="font-bold text-sm text-slate-900 dark:text-white">{title}</span><ChevronDown size={16} className={`text-slate-400 dark:text-slate-300 transition-transform ${isOpen ? 'rotate-180' : ''}`}/>
       </button>
       {isOpen && <div className="p-4 pt-0 text-xs text-slate-600 dark:text-slate-200 border-t border-slate-50 dark:border-slate-700 mt-1"><div className="pt-3">{children}</div></div>}
    </div>
  )
}
