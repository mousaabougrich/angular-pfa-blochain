import { Injectable, signal, effect } from '@angular/core';

export type Language = 'en' | 'fr' | 'ar' | 'es';

export interface Translations {
  // Common
  common: {
    dashboard: string;
    blockchain: string;
    users: string;
    staking: string;
    settings: string;
    logout: string;
    save: string;
    cancel: string;
    loading: string;
    error: string;
    success: string;
    close: string;
  };
  
  // Settings
  settings: {
    title: string;
    subtitle: string;
    appearance: string;
    language: string;
    theme: string;
    lightMode: string;
    darkMode: string;
    selectLanguage: string;
    selectTheme: string;
    changesSaved: string;
  };
  
  // Dashboard
  dashboard: {
    title: string;
    subtitle: string;
    totalUsers: string;
    totalWallets: string;
    totalBalance: string;
    blockchainHeight: string;
    totalTransactions: string;
    totalStaked: string;
    networkHealth: string;
    connectedPeers: string;
  };
  
  // Staking
  staking: {
    title: string;
    subtitle: string;
    totalStaked: string;
    totalRewards: string;
    activeStakes: string;
    averageAPY: string;
    createStake: string;
    unlockExpired: string;
    distributeRewards: string;
    wallet: string;
    stakedAmount: string;
    rewards: string;
    lockPeriod: string;
    status: string;
    actions: string;
    topStakers: string;
    createNewStake: string;
    selectUser: string;
    selectWallet: string;
    stakeAmount: string;
    lockPeriodUntil: string;
    available: string;
    max: string;
    remainingBalance: string;
    stakePreview: string;
    estimatedAPY: string;
    estimatedReward: string;
    locked: string;
    expired: string;
  };
  
  // Users
  users: {
    title: string;
    subtitle: string;
    createUser: string;
    username: string;
    email: string;
    fullName: string;
    role: string;
    wallets: string;
    balance: string;
    status: string;
    createdAt: string;
    active: string;
    inactive: string;
  };
  
  // Blockchain
  blockchain: {
    title: string;
    subtitle: string;
    blockHeight: string;
    networkStatus: string;
    connected: string;
    disconnected: string;
    lastBlock: string;
    transactions: string;
  };
  
  // Login/Register
  auth: {
    login: string;
    register: string;
    username: string;
    password: string;
    email: string;
    fullName: string;
    rememberMe: string;
    forgotPassword: string;
    alreadyHaveAccount: string;
    dontHaveAccount: string;
  };
}

const translations: Record<Language, Translations> = {
  en: {
    common: {
      dashboard: 'Dashboard',
      blockchain: 'Blockchain',
      users: 'Users & Wallets',
      staking: 'Staking',
      settings: 'Settings',
      logout: 'Logout',
      save: 'Save',
      cancel: 'Cancel',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      close: 'Close',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Manage your preferences',
      appearance: 'Appearance',
      language: 'Language',
      theme: 'Theme',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      selectLanguage: 'Select Language',
      selectTheme: 'Select Theme',
      changesSaved: 'Changes saved successfully!',
    },
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Overview of your blockchain network',
      totalUsers: 'Total Users',
      totalWallets: 'Total Wallets',
      totalBalance: 'Total Balance',
      blockchainHeight: 'Blockchain Height',
      totalTransactions: 'Total Transactions',
      totalStaked: 'Total Staked',
      networkHealth: 'Network Health',
      connectedPeers: 'Connected Peers',
    },
    staking: {
      title: 'Staking Management',
      subtitle: 'Manage stakes, rewards, and validators',
      totalStaked: 'Total Staked',
      totalRewards: 'Total Rewards',
      activeStakes: 'Active Stakes',
      averageAPY: 'Average APY',
      createStake: 'Create Stake',
      unlockExpired: 'Unlock Expired Stakes',
      distributeRewards: 'Distribute Rewards',
      wallet: 'Wallet',
      stakedAmount: 'Staked Amount',
      rewards: 'Rewards',
      lockPeriod: 'Lock Period',
      status: 'Status',
      actions: 'Actions',
      topStakers: 'Top Stakers',
      createNewStake: 'Create New Stake',
      selectUser: 'Select User',
      selectWallet: 'Select Wallet',
      stakeAmount: 'Stake Amount ($)',
      lockPeriodUntil: 'Lock Period (Until)',
      available: 'Available',
      max: 'Max',
      remainingBalance: 'Remaining balance',
      stakePreview: 'Stake Preview',
      estimatedAPY: 'Estimated APY',
      estimatedReward: 'Estimated Reward',
      locked: 'Locked',
      expired: 'Expired',
    },
    users: {
      title: 'Users & Wallets',
      subtitle: 'Manage users and their wallets',
      createUser: 'Create User',
      username: 'Username',
      email: 'Email',
      fullName: 'Full Name',
      role: 'Role',
      wallets: 'Wallets',
      balance: 'Balance',
      status: 'Status',
      createdAt: 'Created At',
      active: 'Active',
      inactive: 'Inactive',
    },
    blockchain: {
      title: 'Blockchain',
      subtitle: 'Monitor blockchain status',
      blockHeight: 'Block Height',
      networkStatus: 'Network Status',
      connected: 'Connected',
      disconnected: 'Disconnected',
      lastBlock: 'Last Block',
      transactions: 'Transactions',
    },
    auth: {
      login: 'Login',
      register: 'Register',
      username: 'Username',
      password: 'Password',
      email: 'Email',
      fullName: 'Full Name',
      rememberMe: 'Remember me',
      forgotPassword: 'Forgot password?',
      alreadyHaveAccount: 'Already have an account?',
      dontHaveAccount: "Don't have an account?",
    },
  },
  fr: {
    common: {
      dashboard: 'Tableau de bord',
      blockchain: 'Blockchain',
      users: 'Utilisateurs et Portefeuilles',
      staking: 'Jalonnement',
      settings: 'Paramètres',
      logout: 'Déconnexion',
      save: 'Enregistrer',
      cancel: 'Annuler',
      loading: 'Chargement...',
      error: 'Erreur',
      success: 'Succès',
      close: 'Fermer',
    },
    settings: {
      title: 'Paramètres',
      subtitle: 'Gérez vos préférences',
      appearance: 'Apparence',
      language: 'Langue',
      theme: 'Thème',
      lightMode: 'Mode clair',
      darkMode: 'Mode sombre',
      selectLanguage: 'Sélectionner la langue',
      selectTheme: 'Sélectionner le thème',
      changesSaved: 'Modifications enregistrées avec succès!',
    },
    dashboard: {
      title: 'Tableau de bord',
      subtitle: 'Aperçu de votre réseau blockchain',
      totalUsers: 'Total des utilisateurs',
      totalWallets: 'Total des portefeuilles',
      totalBalance: 'Solde total',
      blockchainHeight: 'Hauteur de la blockchain',
      totalTransactions: 'Total des transactions',
      totalStaked: 'Total mis en jeu',
      networkHealth: 'Santé du réseau',
      connectedPeers: 'Pairs connectés',
    },
    staking: {
      title: 'Gestion du jalonnement',
      subtitle: 'Gérer les enjeux, récompenses et validateurs',
      totalStaked: 'Total mis en jeu',
      totalRewards: 'Total des récompenses',
      activeStakes: 'Enjeux actifs',
      averageAPY: 'APY moyen',
      createStake: 'Créer un enjeu',
      unlockExpired: 'Déverrouiller les enjeux expirés',
      distributeRewards: 'Distribuer les récompenses',
      wallet: 'Portefeuille',
      stakedAmount: 'Montant mis en jeu',
      rewards: 'Récompenses',
      lockPeriod: 'Période de verrouillage',
      status: 'Statut',
      actions: 'Actions',
      topStakers: 'Meilleurs jalonneurs',
      createNewStake: 'Créer un nouvel enjeu',
      selectUser: 'Sélectionner un utilisateur',
      selectWallet: 'Sélectionner un portefeuille',
      stakeAmount: 'Montant du jalonnement ($)',
      lockPeriodUntil: 'Période de verrouillage (jusqu\'à)',
      available: 'Disponible',
      max: 'Max',
      remainingBalance: 'Solde restant',
      stakePreview: 'Aperçu du jalonnement',
      estimatedAPY: 'APY estimé',
      estimatedReward: 'Récompense estimée',
      locked: 'Verrouillé',
      expired: 'Expiré',
    },
    users: {
      title: 'Utilisateurs et Portefeuilles',
      subtitle: 'Gérer les utilisateurs et leurs portefeuilles',
      createUser: 'Créer un utilisateur',
      username: 'Nom d\'utilisateur',
      email: 'E-mail',
      fullName: 'Nom complet',
      role: 'Rôle',
      wallets: 'Portefeuilles',
      balance: 'Solde',
      status: 'Statut',
      createdAt: 'Créé le',
      active: 'Actif',
      inactive: 'Inactif',
    },
    blockchain: {
      title: 'Blockchain',
      subtitle: 'Surveiller l\'état de la blockchain',
      blockHeight: 'Hauteur du bloc',
      networkStatus: 'Statut du réseau',
      connected: 'Connecté',
      disconnected: 'Déconnecté',
      lastBlock: 'Dernier bloc',
      transactions: 'Transactions',
    },
    auth: {
      login: 'Connexion',
      register: 'S\'inscrire',
      username: 'Nom d\'utilisateur',
      password: 'Mot de passe',
      email: 'E-mail',
      fullName: 'Nom complet',
      rememberMe: 'Se souvenir de moi',
      forgotPassword: 'Mot de passe oublié?',
      alreadyHaveAccount: 'Vous avez déjà un compte?',
      dontHaveAccount: 'Vous n\'avez pas de compte?',
    },
  },
  ar: {
    common: {
      dashboard: 'لوحة التحكم',
      blockchain: 'سلسلة الكتل',
      users: 'المستخدمون والمحافظ',
      staking: 'الرهان',
      settings: 'الإعدادات',
      logout: 'تسجيل الخروج',
      save: 'حفظ',
      cancel: 'إلغاء',
      loading: 'جاري التحميل...',
      error: 'خطأ',
      success: 'نجاح',
      close: 'إغلاق',
    },
    settings: {
      title: 'الإعدادات',
      subtitle: 'إدارة تفضيلاتك',
      appearance: 'المظهر',
      language: 'اللغة',
      theme: 'المظهر',
      lightMode: 'الوضع الفاتح',
      darkMode: 'الوضع الداكن',
      selectLanguage: 'اختر اللغة',
      selectTheme: 'اختر المظهر',
      changesSaved: 'تم حفظ التغييرات بنجاح!',
    },
    dashboard: {
      title: 'لوحة التحكم',
      subtitle: 'نظرة عامة على شبكة سلسلة الكتل الخاصة بك',
      totalUsers: 'إجمالي المستخدمين',
      totalWallets: 'إجمالي المحافظ',
      totalBalance: 'الرصيد الإجمالي',
      blockchainHeight: 'ارتفاع سلسلة الكتل',
      totalTransactions: 'إجمالي المعاملات',
      totalStaked: 'إجمالي المرهون',
      networkHealth: 'صحة الشبكة',
      connectedPeers: 'الأقران المتصلون',
    },
    staking: {
      title: 'إدارة الرهان',
      subtitle: 'إدارة الرهانات والمكافآت والمدققين',
      totalStaked: 'إجمالي المرهون',
      totalRewards: 'إجمالي المكافآت',
      activeStakes: 'الرهانات النشطة',
      averageAPY: 'متوسط APY',
      createStake: 'إنشاء رهان',
      unlockExpired: 'فتح الرهانات المنتهية',
      distributeRewards: 'توزيع المكافآت',
      wallet: 'المحفظة',
      stakedAmount: 'المبلغ المرهون',
      rewards: 'المكافآت',
      lockPeriod: 'فترة القفل',
      status: 'الحالة',
      actions: 'الإجراءات',
      topStakers: 'أفضل المراهنين',
      createNewStake: 'إنشاء رهان جديد',
      selectUser: 'اختر المستخدم',
      selectWallet: 'اختر المحفظة',
      stakeAmount: 'مبلغ الرهان ($)',
      lockPeriodUntil: 'فترة القفل (حتى)',
      available: 'متاح',
      max: 'الحد الأقصى',
      remainingBalance: 'الرصيد المتبقي',
      stakePreview: 'معاينة الرهان',
      estimatedAPY: 'APY المقدر',
      estimatedReward: 'المكافأة المقدرة',
      locked: 'مقفل',
      expired: 'منتهي',
    },
    users: {
      title: 'المستخدمون والمحافظ',
      subtitle: 'إدارة المستخدمين ومحافظهم',
      createUser: 'إنشاء مستخدم',
      username: 'اسم المستخدم',
      email: 'البريد الإلكتروني',
      fullName: 'الاسم الكامل',
      role: 'الدور',
      wallets: 'المحافظ',
      balance: 'الرصيد',
      status: 'الحالة',
      createdAt: 'تاريخ الإنشاء',
      active: 'نشط',
      inactive: 'غير نشط',
    },
    blockchain: {
      title: 'سلسلة الكتل',
      subtitle: 'مراقبة حالة سلسلة الكتل',
      blockHeight: 'ارتفاع الكتلة',
      networkStatus: 'حالة الشبكة',
      connected: 'متصل',
      disconnected: 'غير متصل',
      lastBlock: 'آخر كتلة',
      transactions: 'المعاملات',
    },
    auth: {
      login: 'تسجيل الدخول',
      register: 'التسجيل',
      username: 'اسم المستخدم',
      password: 'كلمة المرور',
      email: 'البريد الإلكتروني',
      fullName: 'الاسم الكامل',
      rememberMe: 'تذكرني',
      forgotPassword: 'نسيت كلمة المرور?',
      alreadyHaveAccount: 'لديك حساب بالفعل?',
      dontHaveAccount: 'ليس لديك حساب?',
    },
  },
  es: {
    common: {
      dashboard: 'Panel de control',
      blockchain: 'Blockchain',
      users: 'Usuarios y Billeteras',
      staking: 'Staking',
      settings: 'Configuración',
      logout: 'Cerrar sesión',
      save: 'Guardar',
      cancel: 'Cancelar',
      loading: 'Cargando...',
      error: 'Error',
      success: 'Éxito',
      close: 'Cerrar',
    },
    settings: {
      title: 'Configuración',
      subtitle: 'Administra tus preferencias',
      appearance: 'Apariencia',
      language: 'Idioma',
      theme: 'Tema',
      lightMode: 'Modo claro',
      darkMode: 'Modo oscuro',
      selectLanguage: 'Seleccionar idioma',
      selectTheme: 'Seleccionar tema',
      changesSaved: '¡Cambios guardados exitosamente!',
    },
    dashboard: {
      title: 'Panel de control',
      subtitle: 'Resumen de tu red blockchain',
      totalUsers: 'Total de usuarios',
      totalWallets: 'Total de billeteras',
      totalBalance: 'Balance total',
      blockchainHeight: 'Altura de blockchain',
      totalTransactions: 'Total de transacciones',
      totalStaked: 'Total apostado',
      networkHealth: 'Salud de la red',
      connectedPeers: 'Pares conectados',
    },
    staking: {
      title: 'Gestión de Staking',
      subtitle: 'Administra apuestas, recompensas y validadores',
      totalStaked: 'Total apostado',
      totalRewards: 'Total de recompensas',
      activeStakes: 'Apuestas activas',
      averageAPY: 'APY promedio',
      createStake: 'Crear apuesta',
      unlockExpired: 'Desbloquear apuestas vencidas',
      distributeRewards: 'Distribuir recompensas',
      wallet: 'Billetera',
      stakedAmount: 'Cantidad apostada',
      rewards: 'Recompensas',
      lockPeriod: 'Período de bloqueo',
      status: 'Estado',
      actions: 'Acciones',
      topStakers: 'Mejores apostadores',
      createNewStake: 'Crear nueva apuesta',
      selectUser: 'Seleccionar usuario',
      selectWallet: 'Seleccionar billetera',
      stakeAmount: 'Cantidad de apuesta ($)',
      lockPeriodUntil: 'Período de bloqueo (Hasta)',
      available: 'Disponible',
      max: 'Máx',
      remainingBalance: 'Balance restante',
      stakePreview: 'Vista previa de apuesta',
      estimatedAPY: 'APY estimado',
      estimatedReward: 'Recompensa estimada',
      locked: 'Bloqueado',
      expired: 'Vencido',
    },
    users: {
      title: 'Usuarios y Billeteras',
      subtitle: 'Administra usuarios y sus billeteras',
      createUser: 'Crear usuario',
      username: 'Nombre de usuario',
      email: 'Correo electrónico',
      fullName: 'Nombre completo',
      role: 'Rol',
      wallets: 'Billeteras',
      balance: 'Balance',
      status: 'Estado',
      createdAt: 'Creado en',
      active: 'Activo',
      inactive: 'Inactivo',
    },
    blockchain: {
      title: 'Blockchain',
      subtitle: 'Monitorear el estado de blockchain',
      blockHeight: 'Altura del bloque',
      networkStatus: 'Estado de la red',
      connected: 'Conectado',
      disconnected: 'Desconectado',
      lastBlock: 'Último bloque',
      transactions: 'Transacciones',
    },
    auth: {
      login: 'Iniciar sesión',
      register: 'Registrarse',
      username: 'Nombre de usuario',
      password: 'Contraseña',
      email: 'Correo electrónico',
      fullName: 'Nombre completo',
      rememberMe: 'Recordarme',
      forgotPassword: '¿Olvidaste tu contraseña?',
      alreadyHaveAccount: '¿Ya tienes una cuenta?',
      dontHaveAccount: '¿No tienes una cuenta?',
    },
  },
};

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private readonly LANGUAGE_KEY = 'biochain-language';
  private readonly defaultLanguage: Language = 'en';
  
  // Signal for current language
  currentLanguage = signal<Language>(this.getInitialLanguage());
  
  // Signal for translations
  translations = signal<Translations>(translations[this.currentLanguage()]);

  constructor() {
    // Apply language on initialization and when it changes
    effect(() => {
      const lang = this.currentLanguage();
      this.translations.set(translations[lang]);
      localStorage.setItem(this.LANGUAGE_KEY, lang);
      this.applyLanguage(lang);
    });
  }

  private getInitialLanguage(): Language {
    // Check localStorage first
    const savedLanguage = localStorage.getItem(this.LANGUAGE_KEY) as Language;
    if (savedLanguage && ['en', 'fr', 'ar', 'es'].includes(savedLanguage)) {
      return savedLanguage;
    }
    
    // Check browser language
    const browserLang = navigator.language.split('-')[0];
    if (['en', 'fr', 'ar', 'es'].includes(browserLang)) {
      return browserLang as Language;
    }
    
    return this.defaultLanguage;
  }

  setLanguage(language: Language): void {
    this.currentLanguage.set(language);
  }

  private applyLanguage(language: Language): void {
    const root = document.documentElement;
    root.setAttribute('lang', language);
    
    // Apply RTL for Arabic
    if (language === 'ar') {
      root.setAttribute('dir', 'rtl');
    } else {
      root.setAttribute('dir', 'ltr');
    }
  }

  getLanguageName(language: Language): string {
    const names: Record<Language, string> = {
      en: 'English',
      fr: 'Français',
      ar: 'العربية',
      es: 'Español',
    };
    return names[language];
  }

  getAvailableLanguages(): Language[] {
    return ['en', 'fr', 'ar', 'es'];
  }
}

