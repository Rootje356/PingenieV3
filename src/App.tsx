import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import './App.css'

type Variant = {
  title: string
  description: string
  keywords: string[]
  altText: string
  cta: string
  overlayText: string
  imageQuery?: string
  imageUrl?: string
}

type SavedPin = {
  id: string
  user_id: string
  topic: string
  title: string
  description: string
  keywords: string[]
  alt_text: string
  cta: string
  overlay_text: string
  image_url: string | null
  style: string
  status: string | null
  scheduled_at: string | null
  campaign_id: string | null
  campaign_name: string | null
  variant_number: number | null
  created_at: string
}

type BrandKit = {
  id: string
  user_id: string
  brand_name: string | null
  website: string | null
  primary_color: string | null
  secondary_color: string | null
  tone: string | null
  default_cta: string | null
  logo_url: string | null
  primary_font: string | null
  secondary_font: string | null
  created_at: string
  updated_at: string
}

type Template = {
  id: string
  name: string
  description: string
  style: string
  tone: string
  cta: string
  primaryColor: string
  secondaryColor: string
  previewBackground: string
  previewText: string
  category: string
}

type FavoriteTemplate = {
  id: string
  user_id: string
  template_id: string
  created_at: string
}

type AppView =
  | 'dashboard'
  | 'create'
  | 'projects'
  | 'calendar'
  | 'templates'
  | 'brandkit'
  | 'analytics'

type TemplateFilter =
  | 'all'
  | 'favorites'

function App() {
  // ----------------------------------
  // AUTH
  // ----------------------------------

  const [user, setUser] =
    useState<User | null>(null)

  const [authMode, setAuthMode] =
    useState<'login' | 'signup'>('login')

  const [email, setEmail] =
    useState('')

  const [password, setPassword] =
    useState('')

  const [authLoading, setAuthLoading] =
    useState(false)

  const [authChecking, setAuthChecking] =
    useState(true)

  const [authError, setAuthError] =
    useState('')

  const [authMessage, setAuthMessage] =
    useState('')

  // ----------------------------------
  // NAVIGATION
  // ----------------------------------

  const [view, setView] =
    useState<AppView>('dashboard')

  // ----------------------------------
  // DASHBOARD
  // ----------------------------------

  const [
    dashboardLoading,
    setDashboardLoading,
  ] = useState(false)

  const [
    dashboardError,
    setDashboardError,
  ] = useState('')

  // ----------------------------------
  // ANALYTICS
  // ----------------------------------

  const [
    analyticsLoading,
    setAnalyticsLoading,
  ] = useState(false)

  const [
    analyticsError,
    setAnalyticsError,
  ] = useState('')

  // ----------------------------------
  // PROJECTS
  // ----------------------------------

  const [savedPins, setSavedPins] =
    useState<SavedPin[]>([])

  const [
    projectsLoading,
    setProjectsLoading,
  ] = useState(false)

  const [
    projectsError,
    setProjectsError,
  ] = useState('')

  const [
    deletingId,
    setDeletingId,
  ] = useState<string | null>(null)

  const [
    projectDownloadingId,
    setProjectDownloadingId,
  ] = useState<string | null>(null)

  // ----------------------------------
  // CONTENT CALENDAR
  // ----------------------------------

  const [
    calendarLoading,
    setCalendarLoading,
  ] = useState(false)

  const [
    calendarError,
    setCalendarError,
  ] = useState('')

  const [
    calendarMonth,
    setCalendarMonth,
  ] = useState(
    new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1
    )
  )

  const [
    schedulingPin,
    setSchedulingPin,
  ] = useState<SavedPin | null>(null)

  const [
    scheduleDateTime,
    setScheduleDateTime,
  ] = useState('')

  const [
    scheduleSaving,
    setScheduleSaving,
  ] = useState(false)

  // ----------------------------------
  // TEMPLATES
  // ----------------------------------

  const templates: Template[] = [
    {
      id: 'minimal-clean',
      name: 'Minimal Clean',
      description:
        'A clean, simple layout for educational and lifestyle content.',
      style: 'Minimalist',
      tone: 'Professional',
      cta: 'Save this for later!',
      primaryColor: '#7547e8',
      secondaryColor: '#f0c98e',
      previewBackground:
        'linear-gradient(145deg, #f8f7ff, #e7e0ff)',
      previewText: '#1d1d1f',
      category: 'Minimal',
    },
    {
      id: 'bold-impact',
      name: 'Bold Impact',
      description:
        'Strong contrast and confident styling for attention-grabbing Pins.',
      style: 'Bold',
      tone: 'Motivational',
      cta: 'Try this today!',
      primaryColor: '#111111',
      secondaryColor: '#ffcf33',
      previewBackground:
        'linear-gradient(145deg, #181818, #343434)',
      previewText: '#ffffff',
      category: 'Bold',
    },
    {
      id: 'luxury-editorial',
      name: 'Luxury Editorial',
      description:
        'Elegant styling for fashion, beauty, interiors and premium brands.',
      style: 'Luxury',
      tone: 'Luxury',
      cta: 'Discover more',
      primaryColor: '#29231f',
      secondaryColor: '#d6b77a',
      previewBackground:
        'linear-gradient(145deg, #221f1d, #5b4a3c)',
      previewText: '#ffffff',
      category: 'Luxury',
    },
    {
      id: 'color-pop',
      name: 'Color Pop',
      description:
        'Bright and playful design for food, DIY, travel and lifestyle content.',
      style: 'Colorful',
      tone: 'Friendly',
      cta: 'Save this idea!',
      primaryColor: '#ff4f91',
      secondaryColor: '#ffd85c',
      previewBackground:
        'linear-gradient(145deg, #ff5fa2, #845cff)',
      previewText: '#ffffff',
      category: 'Colorful',
    },
    {
      id: 'editorial-clean',
      name: 'Clean Editorial',
      description:
        'Magazine-inspired content for guides, tips and thought leadership.',
      style: 'Minimalist',
      tone: 'Educational',
      cta: 'Read the full guide',
      primaryColor: '#f4f0e8',
      secondaryColor: '#303030',
      previewBackground:
        'linear-gradient(145deg, #f5f1e9, #ddd4c7)',
      previewText: '#222222',
      category: 'Editorial',
    },
    {
      id: 'dark-modern',
      name: 'Dark Modern',
      description:
        'A modern dark template for fitness, technology and premium content.',
      style: 'Bold',
      tone: 'Professional',
      cta: 'Explore now',
      primaryColor: '#181920',
      secondaryColor: '#7d5cff',
      previewBackground:
        'linear-gradient(145deg, #14151c, #303441)',
      previewText: '#ffffff',
      category: 'Modern',
    },
  ]

  const [
    activeTemplate,
    setActiveTemplate,
  ] = useState<Template | null>(null)

  const [
    favoriteTemplateIds,
    setFavoriteTemplateIds,
  ] = useState<string[]>([])

  const [
    templateFilter,
    setTemplateFilter,
  ] = useState<TemplateFilter>('all')

  const [
    favoritesLoading,
    setFavoritesLoading,
  ] = useState(false)

  const [
    favoriteError,
    setFavoriteError,
  ] = useState('')

  const [
    togglingFavoriteId,
    setTogglingFavoriteId,
  ] = useState<string | null>(null)

  const visibleTemplates =
    templateFilter === 'favorites'
      ? templates.filter(
          (template) =>
            favoriteTemplateIds.includes(
              template.id
            )
        )
      : templates

  // ----------------------------------
  // BRAND KIT
  // ----------------------------------

  const [brandKit, setBrandKit] =
    useState<BrandKit | null>(null)

  const [
    brandName,
    setBrandName,
  ] = useState('')

  const [
    brandWebsite,
    setBrandWebsite,
  ] = useState('')

  const [
    primaryColor,
    setPrimaryColor,
  ] = useState('#7547e8')

  const [
    secondaryColor,
    setSecondaryColor,
  ] = useState('#f0c98e')

  const [
    brandTone,
    setBrandTone,
  ] = useState('Motivational')

  const [
    defaultCta,
    setDefaultCta,
  ] = useState('')

  const [
    logoUrl,
    setLogoUrl,
  ] = useState('')

  const [
    primaryFont,
    setPrimaryFont,
  ] = useState('Arial')

  const [
    secondaryFont,
    setSecondaryFont,
  ] = useState('Arial')

  const [
    brandLoading,
    setBrandLoading,
  ] = useState(false)

  const [
    brandSaving,
    setBrandSaving,
  ] = useState(false)

  const [
    brandError,
    setBrandError,
  ] = useState('')

  const [
    brandMessage,
    setBrandMessage,
  ] = useState('')

  const fontOptions = [
    'Arial',
    'Georgia',
    'Verdana',
    'Trebuchet MS',
    'Times New Roman',
    'Courier New',
    'Impact',
  ]

  // ----------------------------------
  // PIN GENERATOR
  // ----------------------------------

  const [topic, setTopic] =
    useState('Healthy meal prep')

  const [audience, setAudience] =
    useState('Busy women 25–40')

  const [tone, setTone] =
    useState('Motivational')

  const [language, setLanguage] =
    useState('English')

  const [style, setStyle] =
    useState('Minimalist')

  const defaultVariants: Variant[] = [
    {
      title:
        '7 Healthy Meal Prep Ideas for Busy Weeks',

      description:
        'Make your week easier with these simple and healthy meal prep ideas.',

      keywords: [
        'healthy meal prep',
        'easy meal prep ideas',
        'meal prep for weight loss',
        'healthy lunch ideas',
        'weekly meal prep',
      ],

      altText:
        'Healthy meal prep containers with vegetables, rice and protein.',

      cta:
        'Save this for later!',

      overlayText:
        'HEALTHY MEAL PREP IDEAS',

      imageQuery:
        'healthy meal prep containers',

      imageUrl:
        'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&h=1350&q=85',
    },
    {
      title:
        'Easy Meal Prep Inspiration for a Healthier Week',

      description:
        'Get inspired with simple meal prep ideas that make healthy eating easier all week long.',

      keywords: [
        'meal prep inspiration',
        'healthy weekly meals',
        'easy healthy recipes',
        'meal prep ideas',
        'healthy food planning',
      ],

      altText:
        'Colorful healthy meals prepared in containers for the week.',

      cta:
        'Plan your week now!',

      overlayText:
        'EASY MEAL PREP',

      imageQuery:
        'colorful healthy meal prep',

      imageUrl:
        'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&h=1350&q=85',
    },
    {
      title:
        'The Meal Prep Ideas Busy Women Are Saving Right Now',

      description:
        'Discover practical meal prep ideas designed for busy schedules and healthier everyday eating.',

      keywords: [
        'busy women meal prep',
        'meal prep hacks',
        'healthy meals',
        'weekly food prep',
        'quick meal prep',
      ],

      altText:
        'Modern meal prep containers with healthy food on a kitchen counter.',

      cta:
        'Save these ideas!',

      overlayText:
        'MEAL PREP YOU NEED',

      imageQuery:
        'modern healthy meal prep kitchen',

      imageUrl:
        'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&h=1350&q=85',
    },
  ]

  const [variants, setVariants] =
    useState<Variant[]>(defaultVariants)

  const [
    selectedVariant,
    setSelectedVariant,
  ] = useState(0)

  const [loading, setLoading] =
    useState(false)

  const [
    downloading,
    setDownloading,
  ] = useState(false)

  const [saving, setSaving] =
    useState(false)

  const [
    savingCampaign,
    setSavingCampaign,
  ] = useState(false)

  const [
    campaignName,
    setCampaignName,
  ] = useState('')

  const [
    saveMessage,
    setSaveMessage,
  ] = useState('')

  const [error, setError] =
    useState('')

  const currentVariant =
    variants[selectedVariant]

  // ----------------------------------
  // DASHBOARD / ANALYTICS DERIVED
  // ----------------------------------

  const now = new Date()

  const monthStart =
    new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    )

  const pinsThisMonth =
    savedPins.filter((pin) => {
      const created =
        new Date(
          pin.created_at
        )

      return (
        created >=
        monthStart
      )
    }).length

  const recentPins =
    savedPins.slice(0, 3)

  const recentActivity =
    savedPins.slice(0, 6)

  const styleCounts =
    savedPins.reduce(
      (
        accumulator: Record<
          string,
          number
        >,
        pin
      ) => {
        const pinStyle =
          pin.style ||
          'Unknown'

        accumulator[pinStyle] =
          (accumulator[
            pinStyle
          ] || 0) + 1

        return accumulator
      },
      {}
    )

  const stylesSorted =
    Object.entries(
      styleCounts
    ).sort(
      (a, b) =>
        b[1] - a[1]
    )

  const mostUsedStyle =
    stylesSorted.length > 0
      ? stylesSorted[0][0]
      : 'None'

  const maxStyleCount =
    stylesSorted.length > 0
      ? stylesSorted[0][1]
      : 0

  const oldestPin =
    savedPins.length > 0
      ? savedPins[
          savedPins.length - 1
        ]
      : null

  const weeksActive =
    oldestPin
      ? Math.max(
          1,
          Math.ceil(
            (now.getTime() -
              new Date(
                oldestPin.created_at
              ).getTime()) /
              (
                1000 *
                60 *
                60 *
                24 *
                7
              )
          )
        )
      : 1

  const averagePinsPerWeek =
    savedPins.length > 0
      ? (
          savedPins.length /
          weeksActive
        ).toFixed(1)
      : '0.0'

  const monthlyActivity =
    Array.from(
      {
        length: 6,
      },
      (_, index) => {
        const date =
          new Date(
            now.getFullYear(),
            now.getMonth() -
              (5 - index),
            1
          )

        const year =
          date.getFullYear()

        const month =
          date.getMonth()

        const count =
          savedPins.filter(
            (pin) => {
              const created =
                new Date(
                  pin.created_at
                )

              return (
                created.getFullYear() ===
                  year &&
                created.getMonth() ===
                  month
              )
            }
          ).length

        return {
          label:
            date.toLocaleDateString(
              undefined,
              {
                month:
                  'short',
              }
            ),

          count,
        }
      }
    )

  const maxMonthlyCount =
    Math.max(
      1,
      ...monthlyActivity.map(
        (item) =>
          item.count
      )
    )

  const scheduledPins =
    savedPins
      .filter(
        (pin) =>
          pin.status ===
            'scheduled' &&
          Boolean(
            pin.scheduled_at
          )
      )
      .sort(
        (a, b) =>
          new Date(
            a.scheduled_at!
          ).getTime() -
          new Date(
            b.scheduled_at!
          ).getTime()
      )

  const upcomingScheduledPins =
    scheduledPins
      .filter(
        (pin) =>
          new Date(
            pin.scheduled_at!
          ).getTime() >=
          Date.now()
      )
      .slice(0, 8)

  const campaignGroups = Object.values(
    savedPins.reduce(
      (
        groups: Record<
          string,
          SavedPin[]
        >,
        pin
      ) => {
        if (!pin.campaign_id) {
          return groups
        }

        if (!groups[pin.campaign_id]) {
          groups[pin.campaign_id] = []
        }

        groups[pin.campaign_id].push(pin)

        return groups
      },
      {}
    )
  )
    .map((pins) =>
      [...pins].sort(
        (a, b) =>
          (a.variant_number || 0) -
          (b.variant_number || 0)
      )
    )
    .sort((a, b) =>
      new Date(
        b[0]?.created_at || 0
      ).getTime() -
      new Date(
        a[0]?.created_at || 0
      ).getTime()
    )

  const standalonePins =
    savedPins.filter(
      (pin) => !pin.campaign_id
    )

  const campaignCount =
    campaignGroups.length

  const calendarTitle =
    calendarMonth.toLocaleDateString(
      undefined,
      {
        month: 'long',
        year: 'numeric',
      }
    )

  const calendarDays = (() => {
    const year =
      calendarMonth.getFullYear()

    const month =
      calendarMonth.getMonth()

    const firstDay =
      new Date(
        year,
        month,
        1
      )

    const mondayIndex =
      (firstDay.getDay() + 6) %
      7

    const gridStart =
      new Date(
        year,
        month,
        1 - mondayIndex
      )

    return Array.from(
      { length: 42 },
      (_, index) => {
        const date =
          new Date(gridStart)

        date.setDate(
          gridStart.getDate() +
            index
        )

        const pins =
          scheduledPins.filter(
            (pin) => {
              const scheduled =
                new Date(
                  pin.scheduled_at!
                )

              return (
                scheduled.getFullYear() ===
                  date.getFullYear() &&
                scheduled.getMonth() ===
                  date.getMonth() &&
                scheduled.getDate() ===
                  date.getDate()
              )
            }
          )

        return {
          date,
          pins,
          isCurrentMonth:
            date.getMonth() ===
            month,
          isToday:
            date.toDateString() ===
            new Date().toDateString(),
        }
      }
    )
  })()

  // ----------------------------------
  // SESSION
  // ----------------------------------

  useEffect(() => {
    const checkSession =
      async () => {
        const {
          data: {
            session,
          },
        } =
          await supabase.auth
            .getSession()

        setUser(
          session?.user ??
            null
        )

        setAuthChecking(
          false
        )
      }

    checkSession()

    const {
      data: {
        subscription,
      },
    } =
      supabase.auth
        .onAuthStateChange(
          (
            _event,
            session
          ) => {
            setUser(
              session?.user ??
                null
            )

            setAuthChecking(
              false
            )
          }
        )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  // ----------------------------------
  // AUTH
  // ----------------------------------

  const handleAuth =
    async () => {
      try {
        setAuthLoading(true)
        setAuthError('')
        setAuthMessage('')

        if (
          !email.trim()
        ) {
          throw new Error(
            'Please enter your email.'
          )
        }

        if (
          !password.trim()
        ) {
          throw new Error(
            'Please enter your password.'
          )
        }

        if (
          password.length < 6
        ) {
          throw new Error(
            'Password must be at least 6 characters.'
          )
        }

        if (
          authMode ===
          'signup'
        ) {
          const {
            data,
            error,
          } =
            await supabase.auth
              .signUp({
                email,
                password,
              })

          if (error) {
            throw error
          }

          if (
            data.session
          ) {
            setUser(
              data.session.user
            )

            setView(
              'dashboard'
            )
          } else {
            setAuthMessage(
              'Account created. Check your email to confirm your account.'
            )
          }
        } else {
          const {
            data,
            error,
          } =
            await supabase.auth
              .signInWithPassword({
                email,
                password,
              })

          if (error) {
            throw error
          }

          setUser(
            data.user
          )

          setView(
            'dashboard'
          )
        }
      } catch (err) {
        console.error(
          'Auth error:',
          err
        )

        setAuthError(
          err instanceof Error
            ? err.message
            : 'Authentication failed.'
        )
      } finally {
        setAuthLoading(
          false
        )
      }
    }

  const handleLogout =
    async () => {
      try {
        await supabase.auth
          .signOut()

        setUser(null)
        setEmail('')
        setPassword('')
        setView(
          'dashboard'
        )

        setFavoriteTemplateIds(
          []
        )

        setTemplateFilter(
          'all'
        )
      } catch (err) {
        console.error(
          'Logout error:',
          err
        )
      }
    }

  // ----------------------------------
  // FAVORITE TEMPLATES
  // ----------------------------------

  const loadFavoriteTemplates =
    async () => {
      if (!user) {
        return
      }

      try {
        setFavoritesLoading(
          true
        )

        setFavoriteError('')

        const {
          data,
          error,
        } =
          await supabase
            .from(
              'FavoriteTemplates'
            )
            .select('*')
            .eq(
              'user_id',
              user.id
            )
            .order(
              'created_at',
              {
                ascending:
                  false,
              }
            )

        if (error) {
          throw error
        }

        const favorites =
          (data ||
            []) as FavoriteTemplate[]

        setFavoriteTemplateIds(
          favorites.map(
            (
              favorite
            ) =>
              favorite.template_id
          )
        )
      } catch (err) {
        console.error(
          'Load favorite templates error:',
          err
        )

        setFavoriteError(
          err instanceof Error
            ? err.message
            : 'Could not load your favorite templates.'
        )
      } finally {
        setFavoritesLoading(
          false
        )
      }
    }

  const openTemplates =
    async () => {
      setView(
        'templates'
      )

      await loadFavoriteTemplates()
    }

  const toggleFavoriteTemplate =
    async (
      templateId: string
    ) => {
      if (!user) {
        setFavoriteError(
          'You must be logged in to save favorites.'
        )

        return
      }

      const isFavorite =
        favoriteTemplateIds.includes(
          templateId
        )

      try {
        setTogglingFavoriteId(
          templateId
        )

        setFavoriteError('')

        if (isFavorite) {
          const {
            error,
          } =
            await supabase
              .from(
                'FavoriteTemplates'
              )
              .delete()
              .eq(
                'user_id',
                user.id
              )
              .eq(
                'template_id',
                templateId
              )

          if (error) {
            throw error
          }

          setFavoriteTemplateIds(
            (
              current
            ) =>
              current.filter(
                (
                  id
                ) =>
                  id !==
                  templateId
              )
          )
        } else {
          const {
            error,
          } =
            await supabase
              .from(
                'FavoriteTemplates'
              )
              .insert({
                user_id:
                  user.id,

                template_id:
                  templateId,
              })

          if (error) {
            throw error
          }

          setFavoriteTemplateIds(
            (
              current
            ) =>
              current.includes(
                templateId
              )
                ? current
                : [
                    ...current,
                    templateId,
                  ]
          )
        }
      } catch (err) {
        console.error(
          'Favorite template error:',
          err
        )

        setFavoriteError(
          err instanceof Error
            ? err.message
            : 'The favorite could not be updated.'
        )
      } finally {
        setTogglingFavoriteId(
          null
        )
      }
    }

  // ----------------------------------
  // APPLY TEMPLATE
  // ----------------------------------

  const applyTemplate = (
    template: Template
  ) => {
    setActiveTemplate(
      template
    )

    setStyle(
      template.style
    )

    setTone(
      template.tone
    )

    setPrimaryColor(
      template.primaryColor
    )

    setSecondaryColor(
      template.secondaryColor
    )

    setVariants(
      (current) =>
        current.map(
          (variant) => ({
            ...variant,

            cta:
              template.cta,
          })
        )
    )

    setSelectedVariant(
      0
    )

    setSaveMessage('')
    setError('')

    setView(
      'create'
    )
  }

  // ----------------------------------
  // BRAND KIT HELPERS
  // ----------------------------------

  const applyBrandKitData = (
    kit: BrandKit | null
  ) => {
    setBrandKit(
      kit
    )

    if (kit) {
      setBrandName(
        kit.brand_name ||
          ''
      )

      setBrandWebsite(
        kit.website ||
          ''
      )

      setPrimaryColor(
        kit.primary_color ||
          '#7547e8'
      )

      setSecondaryColor(
        kit.secondary_color ||
          '#f0c98e'
      )

      setBrandTone(
        kit.tone ||
          'Motivational'
      )

      setDefaultCta(
        kit.default_cta ||
          ''
      )

      setLogoUrl(
        kit.logo_url ||
          ''
      )

      setPrimaryFont(
        kit.primary_font ||
          'Arial'
      )

      setSecondaryFont(
        kit.secondary_font ||
          'Arial'
      )
    } else {
      setBrandName('')
      setBrandWebsite('')

      setPrimaryColor(
        '#7547e8'
      )

      setSecondaryColor(
        '#f0c98e'
      )

      setBrandTone(
        'Motivational'
      )

      setDefaultCta('')
      setLogoUrl('')

      setPrimaryFont(
        'Arial'
      )

      setSecondaryFont(
        'Arial'
      )
    }
  }

  // ----------------------------------
  // BRAND KIT LOAD
  // ----------------------------------

  const loadBrandKit =
    async () => {
      if (!user) {
        return
      }

      try {
        setBrandLoading(
          true
        )

        setBrandError('')
        setBrandMessage('')

        const {
          data,
          error,
        } =
          await supabase
            .from(
              'BrandKits'
            )
            .select('*')
            .eq(
              'user_id',
              user.id
            )
            .order(
              'updated_at',
              {
                ascending:
                  false,
              }
            )
            .limit(1)

        if (error) {
          throw error
        }

        const kit =
          data &&
          data.length > 0
            ? (
                data[0] as BrandKit
              )
            : null

        applyBrandKitData(
          kit
        )
      } catch (err) {
        console.error(
          'Load Brand Kit error:',
          err
        )

        setBrandError(
          err instanceof Error
            ? err.message
            : 'Could not load your Brand Kit.'
        )
      } finally {
        setBrandLoading(
          false
        )
      }
    }

  const openBrandKit =
    async () => {
      setView(
        'brandkit'
      )

      await loadBrandKit()
    }

  // ----------------------------------
  // SAVE BRAND KIT
  // ----------------------------------

  const saveBrandKit =
    async () => {
      try {
        setBrandSaving(
          true
        )

        setBrandError('')
        setBrandMessage('')

        if (!user) {
          throw new Error(
            'You must be logged in.'
          )
        }

        if (
          !brandName.trim()
        ) {
          throw new Error(
            'Please enter a brand name.'
          )
        }

        const payload = {
          user_id:
            user.id,

          brand_name:
            brandName.trim(),

          website:
            brandWebsite.trim() ||
            null,

          primary_color:
            primaryColor,

          secondary_color:
            secondaryColor,

          tone:
            brandTone,

          default_cta:
            defaultCta.trim() ||
            null,

          logo_url:
            logoUrl.trim() ||
            null,

          primary_font:
            primaryFont,

          secondary_font:
            secondaryFont,

          updated_at:
            new Date()
              .toISOString(),
        }

        if (
          brandKit?.id
        ) {
          const {
            data,
            error,
          } =
            await supabase
              .from(
                'BrandKits'
              )
              .update(
                payload
              )
              .eq(
                'id',
                brandKit.id
              )
              .select()
              .single()

          if (error) {
            throw error
          }

          applyBrandKitData(
            data as BrandKit
          )
        } else {
          const {
            data,
            error,
          } =
            await supabase
              .from(
                'BrandKits'
              )
              .insert(
                payload
              )
              .select()
              .single()

          if (error) {
            throw error
          }

          applyBrandKitData(
            data as BrandKit
          )
        }

        setBrandMessage(
          '✓ Brand Kit saved successfully!'
        )
      } catch (err) {
        console.error(
          'Save Brand Kit error:',
          err
        )

        setBrandError(
          err instanceof Error
            ? err.message
            : 'The Brand Kit could not be saved.'
        )
      } finally {
        setBrandSaving(
          false
        )
      }
    }

  // ----------------------------------
  // APPLY BRAND KIT
  // ----------------------------------

  const applyBrandKit =
    () => {
      setTone(
        brandTone
      )

      if (
        defaultCta.trim()
      ) {
        setVariants(
          (current) =>
            current.map(
              (variant) => ({
                ...variant,

                cta:
                  defaultCta.trim(),
              })
            )
        )
      }

      setActiveTemplate(
        null
      )

      setView(
        'create'
      )

      setSaveMessage('')
      setError('')
    }

  // ----------------------------------
  // PROJECTS LOAD
  // ----------------------------------

  const loadSavedPins =
    async () => {
      try {
        setProjectsLoading(
          true
        )

        setProjectsError('')

        const {
          data,
          error,
        } =
          await supabase
            .from('Pins')
            .select('*')
            .order(
              'created_at',
              {
                ascending:
                  false,
              }
            )

        if (error) {
          throw error
        }

        setSavedPins(
          (data ||
            []) as SavedPin[]
        )
      } catch (err) {
        console.error(
          'Load projects error:',
          err
        )

        setProjectsError(
          err instanceof Error
            ? err.message
            : 'Could not load your saved Pins.'
        )
      } finally {
        setProjectsLoading(
          false
        )
      }
    }

  const openProjects =
    async () => {
      setView(
        'projects'
      )

      await loadSavedPins()
    }

  // ----------------------------------
  // CONTENT CALENDAR
  // ----------------------------------

  const loadCalendar =
    async () => {
      if (!user) {
        return
      }

      try {
        setCalendarLoading(
          true
        )

        setCalendarError('')

        const {
          data,
          error,
        } =
          await supabase
            .from('Pins')
            .select('*')
            .order(
              'scheduled_at',
              {
                ascending: true,
                nullsFirst: false,
              }
            )

        if (error) {
          throw error
        }

        setSavedPins(
          (data ||
            []) as SavedPin[]
        )
      } catch (err) {
        console.error(
          'Calendar load error:',
          err
        )

        setCalendarError(
          err instanceof Error
            ? err.message
            : 'Could not load the content calendar.'
        )
      } finally {
        setCalendarLoading(
          false
        )
      }
    }

  const openCalendar =
    async () => {
      setView(
        'calendar'
      )

      await loadCalendar()
    }

  const toDateTimeLocalValue =
    (date: Date) => {
      const offset =
        date.getTimezoneOffset()

      const localDate =
        new Date(
          date.getTime() -
            offset * 60000
        )

      return localDate
        .toISOString()
        .slice(0, 16)
    }

  const openScheduleModal =
    (pin: SavedPin) => {
      setCalendarError('')
      setProjectsError('')

      setSchedulingPin(
        pin
      )

      if (
        pin.scheduled_at
      ) {
        setScheduleDateTime(
          toDateTimeLocalValue(
            new Date(
              pin.scheduled_at
            )
          )
        )
      } else {
        const suggested =
          new Date()

        suggested.setDate(
          suggested.getDate() +
            1
        )

        suggested.setHours(
          10,
          0,
          0,
          0
        )

        setScheduleDateTime(
          toDateTimeLocalValue(
            suggested
          )
        )
      }
    }

  const savePinSchedule =
    async () => {
      if (
        !schedulingPin
      ) {
        return
      }

      if (
        !scheduleDateTime
      ) {
        setCalendarError(
          'Choose a date and time first.'
        )

        return
      }

      try {
        setScheduleSaving(
          true
        )

        setCalendarError('')
        setProjectsError('')

        const scheduledAt =
          new Date(
            scheduleDateTime
          )

        if (
          Number.isNaN(
            scheduledAt.getTime()
          )
        ) {
          throw new Error(
            'The selected date is invalid.'
          )
        }

        const {
          data,
          error,
        } =
          await supabase
            .from('Pins')
            .update({
              status:
                'scheduled',
              scheduled_at:
                scheduledAt.toISOString(),
            })
            .eq(
              'id',
              schedulingPin.id
            )
            .select()
            .single()

        if (error) {
          throw error
        }

        setSavedPins(
          (current) =>
            current.map(
              (pin) =>
                pin.id ===
                schedulingPin.id
                  ? (data as SavedPin)
                  : pin
            )
        )

        setSchedulingPin(
          null
        )

        setScheduleDateTime(
          ''
        )
      } catch (err) {
        console.error(
          'Schedule Pin error:',
          err
        )

        const message =
          err instanceof Error
            ? err.message
            : 'The Pin could not be scheduled.'

        setCalendarError(
          message
        )

        setProjectsError(
          message
        )
      } finally {
        setScheduleSaving(
          false
        )
      }
    }

  const unschedulePin =
    async (
      pin: SavedPin
    ) => {
      try {
        setCalendarError('')
        setProjectsError('')

        const {
          data,
          error,
        } =
          await supabase
            .from('Pins')
            .update({
              status: 'saved',
              scheduled_at: null,
            })
            .eq(
              'id',
              pin.id
            )
            .select()
            .single()

        if (error) {
          throw error
        }

        setSavedPins(
          (current) =>
            current.map(
              (item) =>
                item.id ===
                pin.id
                  ? (data as SavedPin)
                  : item
            )
        )
      } catch (err) {
        console.error(
          'Unschedule Pin error:',
          err
        )

        const message =
          err instanceof Error
            ? err.message
            : 'The Pin could not be unscheduled.'

        setCalendarError(
          message
        )

        setProjectsError(
          message
        )
      }
    }

  const previousCalendarMonth =
    () => {
      setCalendarMonth(
        (current) =>
          new Date(
            current.getFullYear(),
            current.getMonth() -
              1,
            1
          )
      )
    }

  const nextCalendarMonth =
    () => {
      setCalendarMonth(
        (current) =>
          new Date(
            current.getFullYear(),
            current.getMonth() +
              1,
            1
          )
      )
    }

  const goToCurrentMonth =
    () => {
      const today =
        new Date()

      setCalendarMonth(
        new Date(
          today.getFullYear(),
          today.getMonth(),
          1
        )
      )
    }

  // ----------------------------------
  // DASHBOARD LOAD
  // ----------------------------------

  const loadDashboard =
    async () => {
      if (!user) {
        return
      }

      try {
        setDashboardLoading(
          true
        )

        setDashboardError('')

        const [
          pinsResult,
          brandResult,
        ] =
          await Promise.all([
            supabase
              .from('Pins')
              .select('*')
              .order(
                'created_at',
                {
                  ascending:
                    false,
                }
              ),

            supabase
              .from(
                'BrandKits'
              )
              .select('*')
              .eq(
                'user_id',
                user.id
              )
              .order(
                'updated_at',
                {
                  ascending:
                    false,
                }
              )
              .limit(1),
          ])

        if (
          pinsResult.error
        ) {
          throw pinsResult.error
        }

        if (
          brandResult.error
        ) {
          throw brandResult.error
        }

        setSavedPins(
          (pinsResult.data ||
            []) as SavedPin[]
        )

        const kit =
          brandResult.data &&
          brandResult.data
            .length > 0
            ? (
                brandResult
                  .data[0] as BrandKit
              )
            : null

        applyBrandKitData(
          kit
        )
      } catch (err) {
        console.error(
          'Dashboard load error:',
          err
        )

        setDashboardError(
          err instanceof Error
            ? err.message
            : 'Could not load dashboard.'
        )
      } finally {
        setDashboardLoading(
          false
        )
      }
    }

  const openDashboard =
    async () => {
      setView(
        'dashboard'
      )

      await loadDashboard()
    }

  // ----------------------------------
  // ANALYTICS LOAD
  // ----------------------------------

  const loadAnalytics =
    async () => {
      if (!user) {
        return
      }

      try {
        setAnalyticsLoading(
          true
        )

        setAnalyticsError('')

        const {
          data,
          error,
        } =
          await supabase
            .from('Pins')
            .select('*')
            .order(
              'created_at',
              {
                ascending:
                  false,
              }
            )

        if (error) {
          throw error
        }

        setSavedPins(
          (data ||
            []) as SavedPin[]
        )
      } catch (err) {
        console.error(
          'Analytics load error:',
          err
        )

        setAnalyticsError(
          err instanceof Error
            ? err.message
            : 'Could not load analytics.'
        )
      } finally {
        setAnalyticsLoading(
          false
        )
      }
    }

  const openAnalytics =
    async () => {
      setView(
        'analytics'
      )

      await loadAnalytics()
    }

  // ----------------------------------
  // INITIAL DATA
  // ----------------------------------

  useEffect(() => {
    if (
      user &&
      view ===
        'dashboard'
    ) {
      loadDashboard()
      loadFavoriteTemplates()
    }
  }, [user])

  // ----------------------------------
  // OPEN SAVED PIN
  // ----------------------------------

  const openSavedPin = (
    pin: SavedPin
  ) => {
    const loadedVariant: Variant =
      {
        title:
          pin.title || '',

        description:
          pin.description ||
          '',

        keywords:
          Array.isArray(
            pin.keywords
          )
            ? pin.keywords
            : [],

        altText:
          pin.alt_text ||
          '',

        cta:
          pin.cta ||
          '',

        overlayText:
          pin.overlay_text ||
          '',

        imageUrl:
          pin.image_url ||
          undefined,
      }

    setTopic(
      pin.topic ||
        ''
    )

    setStyle(
      pin.style ||
        'Minimalist'
    )

    setVariants([
      {
        ...loadedVariant,
      },
      {
        ...loadedVariant,
      },
      {
        ...loadedVariant,
      },
    ])

    setActiveTemplate(
      null
    )

    setSelectedVariant(
      0
    )

    setSaveMessage('')
    setError('')

    setView(
      'create'
    )
  }

  const openCampaign = (
    campaignPins: SavedPin[]
  ) => {
    if (campaignPins.length === 0) {
      return
    }

    const sortedPins =
      [...campaignPins].sort(
        (a, b) =>
          (a.variant_number || 0) -
          (b.variant_number || 0)
      )

    const firstPin =
      sortedPins[0]

    setTopic(
      firstPin.topic || ''
    )

    setCampaignName(
      firstPin.campaign_name ||
        firstPin.topic ||
        ''
    )

    setStyle(
      firstPin.style ||
        'Minimalist'
    )

    setVariants(
      sortedPins.map(
        (pin) => ({
          title:
            pin.title || '',
          description:
            pin.description || '',
          keywords:
            Array.isArray(
              pin.keywords
            )
              ? pin.keywords
              : [],
          altText:
            pin.alt_text || '',
          cta:
            pin.cta || '',
          overlayText:
            pin.overlay_text || '',
          imageUrl:
            pin.image_url ||
            undefined,
        })
      )
    )

    setActiveTemplate(null)
    setSelectedVariant(0)
    setSaveMessage('')
    setError('')
    setView('create')
  }

  // ----------------------------------
  // DELETE SAVED PIN
  // ----------------------------------

  const deleteSavedPin =
    async (
      id: string
    ) => {
      const confirmed =
        window.confirm(
          'Are you sure you want to delete this Pin?'
        )

      if (!confirmed) {
        return
      }

      try {
        setDeletingId(
          id
        )

        setProjectsError('')

        const {
          error,
        } =
          await supabase
            .from('Pins')
            .delete()
            .eq(
              'id',
              id
            )

        if (error) {
          throw error
        }

        setSavedPins(
          (pins) =>
            pins.filter(
              (pin) =>
                pin.id !== id
            )
        )
      } catch (err) {
        console.error(
          'Delete Pin error:',
          err
        )

        setProjectsError(
          err instanceof Error
            ? err.message
            : 'The Pin could not be deleted.'
        )
      } finally {
        setDeletingId(
          null
        )
      }
    }

  // ----------------------------------
  // DYNAMIC IMAGES
  // ----------------------------------

  const findImage =
    async (
      imageQuery: string,
      index: number,
      generationSeed: string
    ) => {
      try {
        const randomOffset =
          Math.floor(
            Math.random() *
              20
          )

        const imageIndex =
          index +
          randomOffset

        const response =
          await fetch(
            `/api/image?query=${encodeURIComponent(
              imageQuery
            )}&index=${imageIndex}&seed=${encodeURIComponent(
              generationSeed
            )}`,
            {
              method:
                'GET',

              cache:
                'no-store',

              headers: {
                Accept:
                  'application/json',

                'Cache-Control':
                  'no-cache',
              },
            }
          )

        if (
          !response.ok
        ) {
          const errorText =
            await response.text()

          console.error(
            'Image API error:',
            response.status,
            errorText
          )

          return ''
        }

        const responseText =
          await response.text()

        if (
          !responseText
        ) {
          return ''
        }

        let data

        try {
          data =
            JSON.parse(
              responseText
            )
        } catch {
          return ''
        }

        return (
          data.imageUrl ||
          ''
        )
      } catch (error) {
        console.error(
          'Image search error:',
          error
        )

        return ''
      }
    }

  // ----------------------------------
  // GENERATE CONTENT
  // ----------------------------------

  const generateContent =
    async () => {
      if (
        !topic.trim()
      ) {
        setError(
          'Please enter a topic.'
        )

        return
      }

      try {
        setLoading(true)

        setError('')
        setSaveMessage('')

        const generationSeed =
          `${Date.now()}-${Math.random()
            .toString(36)
            .slice(2)}`

        const response =
          await fetch(
            '/api/generate',
            {
              method:
                'POST',

              cache:
                'no-store',

              headers: {
                'Content-Type':
                  'application/json',

                'Cache-Control':
                  'no-cache',
              },

              body:
                JSON.stringify({
                  topic,
                  audience,
                  tone,
                  language,
                  style,

                  template:
                    activeTemplate
                      ?.name ||
                    null,

                  generationSeed,
                }),
            }
          )

        const responseText =
          await response.text()

        if (
          !responseText
        ) {
          throw new Error(
            'The AI server returned an empty response.'
          )
        }

        let data

        try {
          data =
            JSON.parse(
              responseText
            )
        } catch {
          throw new Error(
            `Invalid server response: ${responseText}`
          )
        }

        if (
          !response.ok
        ) {
          throw new Error(
            data?.error ||
              'Generation failed'
          )
        }

        if (
          !Array.isArray(
            data.variants
          ) ||
          data.variants
            .length < 1
        ) {
          throw new Error(
            'The AI did not return any variants.'
          )
        }

        const generatedVariants: Variant[] =
          data.variants

        const variantsWithImages =
          await Promise.all(
            generatedVariants.map(
              async (
                variant,
                index
              ) => {
                const imageQuery =
                  variant.imageQuery
                    ?.trim() ||
                  topic.trim()

                const imageUrl =
                  await findImage(
                    imageQuery,
                    index,
                    generationSeed
                  )

                const selectedCta =
                  defaultCta.trim() ||
                  activeTemplate
                    ?.cta ||
                  variant.cta

                return {
                  ...variant,

                  cta:
                    selectedCta,

                  imageUrl:
                    imageUrl ||
                    defaultVariants[
                      index %
                        defaultVariants.length
                    ].imageUrl,
                }
              }
            )
          )

        setVariants(
          variantsWithImages
        )

        setSelectedVariant(
          0
        )
      } catch (err) {
        console.error(
          'Generate error:',
          err
        )

        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong while generating the content.'
        )
      } finally {
        setLoading(false)
      }
    }

  // ----------------------------------
  // EDIT VARIANT
  // ----------------------------------

  const updateCurrentVariant =
    (
      field:
        keyof Variant,

      value:
        | string
        | string[]
    ) => {
      setSaveMessage('')

      setVariants(
        (current) =>
          current.map(
            (
              variant,
              index
            ) =>
              index ===
              selectedVariant
                ? {
                    ...variant,

                    [field]:
                      value,
                  }
                : variant
          )
      )
    }

  // ----------------------------------
  // SAVE PIN
  // ----------------------------------

  const saveSelectedPin =
    async () => {
      try {
        setSaving(true)

        setError('')
        setSaveMessage('')

        if (!user) {
          throw new Error(
            'You must be logged in to save a Pin.'
          )
        }

        const variant =
          variants[
            selectedVariant
          ]

        if (!variant) {
          throw new Error(
            'No Pin variant selected.'
          )
        }

        const {
          data,
          error:
            saveError,
        } =
          await supabase
            .from('Pins')
            .insert({
              user_id:
                user.id,

              topic,

              title:
                variant.title,

              description:
                variant.description,

              keywords:
                variant.keywords,

              alt_text:
                variant.altText,

              cta:
                variant.cta,

              overlay_text:
                variant.overlayText,

              image_url:
                variant.imageUrl ||
                null,

              style,

              status:
                'saved',

              scheduled_at:
                null,

              campaign_id:
                null,

              campaign_name:
                null,

              variant_number:
                null,
            })
            .select()
            .single()

        if (
          saveError
        ) {
          throw saveError
        }

        if (data) {
          setSavedPins(
            (
              current
            ) => [
              data as SavedPin,

              ...current,
            ]
          )
        }

        setSaveMessage(
          '✓ Pin saved successfully!'
        )
      } catch (err) {
        console.error(
          'Save Pin error:',
          err
        )

        setError(
          err instanceof Error
            ? err.message
            : 'The Pin could not be saved.'
        )
      } finally {
        setSaving(false)
      }
    }

  const saveAllVariantsAsCampaign =
    async () => {
      try {
        setSavingCampaign(true)
        setError('')
        setSaveMessage('')

        if (!user) {
          throw new Error(
            'You must be logged in to save a campaign.'
          )
        }

        if (variants.length === 0) {
          throw new Error(
            'Generate Pin variants first.'
          )
        }

        const finalCampaignName =
          campaignName.trim() ||
          topic.trim()

        if (!finalCampaignName) {
          throw new Error(
            'Please enter a campaign name or topic.'
          )
        }

        const campaignId =
          crypto.randomUUID()

        const rows =
          variants.map(
            (variant, index) => ({
              user_id:
                user.id,
              topic,
              title:
                variant.title,
              description:
                variant.description,
              keywords:
                variant.keywords,
              alt_text:
                variant.altText,
              cta:
                variant.cta,
              overlay_text:
                variant.overlayText,
              image_url:
                variant.imageUrl ||
                null,
              style,
              status:
                'saved',
              scheduled_at:
                null,
              campaign_id:
                campaignId,
              campaign_name:
                finalCampaignName,
              variant_number:
                index + 1,
            })
          )

        const {
          data,
          error: saveError,
        } =
          await supabase
            .from('Pins')
            .insert(rows)
            .select()

        if (saveError) {
          throw saveError
        }

        if (data) {
          setSavedPins(
            (current) => [
              ...(data as SavedPin[]),
              ...current,
            ]
          )
        }

        setCampaignName(
          finalCampaignName
        )

        setSaveMessage(
          `✓ Campaign saved with ${rows.length} Pins!`
        )
      } catch (err) {
        console.error(
          'Save campaign error:',
          err
        )

        setError(
          err instanceof Error
            ? err.message
            : 'The campaign could not be saved.'
        )
      } finally {
        setSavingCampaign(false)
      }
    }


  // ----------------------------------
  // CSV EXPORT
  // ----------------------------------

  const csvEscape = (value: unknown) => {
    const text = String(value ?? '')
    return `"${text.replace(/"/g, '""')}"`
  }

  const downloadCsv = (pins: SavedPin[], filename: string) => {
    if (pins.length === 0) {
      setProjectsError('There are no Pins to export.')
      return
    }

    const headers = [
      'Campaign',
      'Campaign ID',
      'Variant',
      'Topic',
      'Title',
      'Description',
      'Keywords',
      'Alt Text',
      'CTA',
      'Overlay Text',
      'Style',
      'Status',
      'Scheduled At',
      'Created At',
      'Image URL',
    ]

    const rows = pins.map((pin) => [
      pin.campaign_name || '',
      pin.campaign_id || '',
      pin.variant_number || '',
      pin.topic || '',
      pin.title || '',
      pin.description || '',
      Array.isArray(pin.keywords) ? pin.keywords.join(' | ') : '',
      pin.alt_text || '',
      pin.cta || '',
      pin.overlay_text || '',
      pin.style || '',
      pin.status || 'saved',
      pin.scheduled_at || '',
      pin.created_at || '',
      pin.image_url || '',
    ])

    const csv = [headers, ...rows]
      .map((row) => row.map(csvEscape).join(','))
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const exportAllPinsCsv = () => {
    setProjectsError('')
    downloadCsv(
      savedPins,
      `pingenie-all-pins-${new Date().toISOString().slice(0, 10)}.csv`
    )
  }

  const exportCampaignCsv = (campaignPins: SavedPin[]) => {
    const name =
      campaignPins[0]?.campaign_name ||
      campaignPins[0]?.topic ||
      'campaign'

    const safeName = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    downloadCsv(
      campaignPins,
      `pingenie-${safeName || 'campaign'}.csv`
    )
  }

  // ----------------------------------
  // PNG CREATOR
  // ----------------------------------

  const downloadPinData =
    async (
      pinTopic: string,
      variant: Variant,
      number = 1
    ) => {
      if (
        !variant.imageUrl
      ) {
        throw new Error(
          'No image is available for this Pin.'
        )
      }

      const canvas =
        document.createElement(
          'canvas'
        )

      canvas.width =
        1000

      canvas.height =
        1500

      const ctx =
        canvas.getContext(
          '2d'
        )

      if (!ctx) {
        throw new Error(
          'Your browser does not support canvas.'
        )
      }

      const image =
        new Image()

      image.crossOrigin =
        'anonymous'

      await new Promise<void>(
        (
          resolve,
          reject
        ) => {
          image.onload =
            () =>
              resolve()

          image.onerror =
            () =>
              reject(
                new Error(
                  'The Pin image could not be loaded.'
                )
              )

          image.src =
            variant.imageUrl!
        }
      )

      const canvasRatio =
        canvas.width /
        canvas.height

      const imageRatio =
        image.width /
        image.height

      let sourceX = 0
      let sourceY = 0

      let sourceWidth =
        image.width

      let sourceHeight =
        image.height

      if (
        imageRatio >
        canvasRatio
      ) {
        sourceWidth =
          image.height *
          canvasRatio

        sourceX =
          (
            image.width -
            sourceWidth
          ) / 2
      } else {
        sourceHeight =
          image.width /
          canvasRatio

        sourceY =
          (
            image.height -
            sourceHeight
          ) / 2
      }

      ctx.drawImage(
        image,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        canvas.width,
        canvas.height
      )

      const gradient =
        ctx.createLinearGradient(
          0,
          0,
          0,
          canvas.height
        )

      gradient.addColorStop(
        0,
        'rgba(0,0,0,0.08)'
      )

      gradient.addColorStop(
        0.45,
        'rgba(0,0,0,0.12)'
      )

      gradient.addColorStop(
        1,
        'rgba(0,0,0,0.72)'
      )

      ctx.fillStyle =
        gradient

      ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
      )

      ctx.fillStyle =
        'white'

      ctx.font =
        `600 30px "${secondaryFont}", Arial, sans-serif`

      ctx.textAlign =
        'left'

      ctx.fillText(
        brandName
          ? brandName.toUpperCase()
          : 'PINGENIE',
        80,
        95
      )

      const drawWrappedText =
        (
          text: string,
          x: number,
          y: number,
          maxWidth: number,
          lineHeight: number
        ) => {
          const words =
            text.split(' ')

          let line = ''
          let currentY = y

          for (
            let i = 0;
            i <
            words.length;
            i++
          ) {
            const testLine =
              line +
              words[i] +
              ' '

            const metrics =
              ctx.measureText(
                testLine
              )

            if (
              metrics.width >
                maxWidth &&
              line
            ) {
              ctx.fillText(
                line.trim(),
                x,
                currentY
              )

              line =
                words[i] +
                ' '

              currentY +=
                lineHeight
            } else {
              line =
                testLine
            }
          }

          if (line) {
            ctx.fillText(
              line.trim(),
              x,
              currentY
            )
          }

          return currentY
        }

      ctx.fillStyle =
        'white'

      ctx.font =
        `bold 82px "${primaryFont}", Arial, sans-serif`

      const headline =
        variant.overlayText ||
        variant.title

      const titleEndY =
        drawWrappedText(
          headline.toUpperCase(),
          80,
          1030,
          840,
          95
        )

      const ctaY =
        titleEndY +
        80

      ctx.font =
        `600 32px "${secondaryFont}", Arial, sans-serif`

      const ctaText =
        variant.cta ||
        defaultCta ||
        activeTemplate?.cta ||
        'Save this for later!'

      const ctaMetrics =
        ctx.measureText(
          ctaText
        )

      const ctaWidth =
        Math.min(
          ctaMetrics.width +
            50,
          840
        )

      ctx.fillStyle =
        primaryColor ||
        '#7547e8'

      ctx.beginPath()

      ctx.roundRect(
        80,
        ctaY - 45,
        ctaWidth,
        65,
        15
      )

      ctx.fill()

      ctx.fillStyle =
        '#ffffff'

      ctx.fillText(
        ctaText,
        105,
        ctaY
      )

      const blob =
        await new Promise<Blob | null>(
          (
            resolve
          ) => {
            canvas.toBlob(
              resolve,
              'image/png',
              1
            )
          }
        )

      if (!blob) {
        throw new Error(
          'Could not create the PNG.'
        )
      }

      const url =
        URL.createObjectURL(
          blob
        )

      const link =
        document.createElement(
          'a'
        )

      const safeTopic =
        pinTopic
          .toLowerCase()
          .replace(
            /[^a-z0-9]+/g,
            '-'
          )
          .replace(
            /^-|-$/g,
            ''
          )

      link.href =
        url

      link.download =
        `pingenie-${
          safeTopic ||
          'pin'
        }-${number}.png`

      document.body
        .appendChild(
          link
        )

      link.click()
      link.remove()

      setTimeout(
        () => {
          URL.revokeObjectURL(
            url
          )
        },
        1000
      )
    }

  const downloadSelectedPin =
    async () => {
      try {
        setDownloading(
          true
        )

        setError('')

        await downloadPinData(
          topic,
          variants[
            selectedVariant
          ],
          selectedVariant +
            1
        )
      } catch (err) {
        console.error(
          'Download error:',
          err
        )

        setError(
          err instanceof Error
            ? err.message
            : 'The Pin could not be downloaded.'
        )
      } finally {
        setDownloading(
          false
        )
      }
    }

  const downloadSavedPin =
    async (
      pin: SavedPin
    ) => {
      try {
        setProjectDownloadingId(
          pin.id
        )

        setProjectsError('')

        await downloadPinData(
          pin.topic,
          {
            title:
              pin.title,

            description:
              pin.description,

            keywords:
              pin.keywords,

            altText:
              pin.alt_text,

            cta:
              pin.cta,

            overlayText:
              pin.overlay_text,

            imageUrl:
              pin.image_url ||
              undefined,
          }
        )
      } catch (err) {
        console.error(
          'Project download error:',
          err
        )

        setProjectsError(
          err instanceof Error
            ? err.message
            : 'The Pin could not be downloaded.'
        )
      } finally {
        setProjectDownloadingId(
          null
        )
      }
    }

  // ----------------------------------
  // AUTH LOADING
  // ----------------------------------

  if (
    authChecking
  ) {
    return (
      <div className="authPage">
        <div className="authCard">
          <div className="authLogo">
            P
          </div>

          <h1>
            PinGenie
          </h1>

          <p>
            Loading your account...
          </p>
        </div>
      </div>
    )
  }

  // ----------------------------------
  // LOGIN
  // ----------------------------------

  if (!user) {
    return (
      <div className="authPage">
        <div className="authCard">
          <div className="authLogo">
            P
          </div>

          <h1>
            PinGenie
          </h1>

          <p>
            Pinterest AI Studio
          </p>

          <div className="authTabs">
            <button
              className={
                authMode ===
                'login'
                  ? 'authTab activeAuthTab'
                  : 'authTab'
              }
              onClick={() => {
                setAuthMode(
                  'login'
                )

                setAuthError('')
                setAuthMessage('')
              }}
            >
              Login
            </button>

            <button
              className={
                authMode ===
                'signup'
                  ? 'authTab activeAuthTab'
                  : 'authTab'
              }
              onClick={() => {
                setAuthMode(
                  'signup'
                )

                setAuthError('')
                setAuthMessage('')
              }}
            >
              Sign Up
            </button>
          </div>

          <label>
            Email
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(
                e.target.value
              )
            }
            placeholder="you@example.com"
          />

          <label>
            Password
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) =>
              setPassword(
                e.target.value
              )
            }
            placeholder="Minimum 6 characters"
          />

          <button
            className="authButton"
            onClick={
              handleAuth
            }
            disabled={
              authLoading
            }
          >
            {authLoading
              ? 'Please wait...'
              : authMode ===
                  'login'
                ? 'Login'
                : 'Create account'}
          </button>

          {authError && (
            <p className="authError">
              {authError}
            </p>
          )}

          {authMessage && (
            <p className="authMessage">
              {authMessage}
            </p>
          )}
        </div>
      </div>
    )
  }

  // ----------------------------------
  // MAIN APP
  // ----------------------------------

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logoArea">
          <div className="logoIcon">
            P
          </div>

          <div>
            <h2>
              PinGenie
            </h2>

            <span>
              Pinterest AI Studio
            </span>
          </div>
        </div>

        <nav>
          <button
            className={
              view ===
              'dashboard'
                ? 'active'
                : ''
            }
            onClick={
              openDashboard
            }
          >
            ⌂ Dashboard
          </button>

          <button
            className={
              view ===
              'create'
                ? 'active'
                : ''
            }
            onClick={() =>
              setView(
                'create'
              )
            }
          >
            ✦ Create Pin
          </button>

          <button
            className={
              view ===
              'projects'
                ? 'active'
                : ''
            }
            onClick={
              openProjects
            }
          >
            ▣ Projects
          </button>

          <button
            className={
              view ===
              'calendar'
                ? 'active'
                : ''
            }
            onClick={
              openCalendar
            }
          >
            📅 Content Calendar
          </button>

          <button
            className={
              view ===
              'templates'
                ? 'active'
                : ''
            }
            onClick={
              openTemplates
            }
          >
            ▦ Templates
          </button>

          <button
            className={
              view ===
              'brandkit'
                ? 'active'
                : ''
            }
            onClick={
              openBrandKit
            }
          >
            ◇ Brand Kit
          </button>

          <button
            className={
              view ===
              'analytics'
                ? 'active'
                : ''
            }
            onClick={
              openAnalytics
            }
          >
            ◫ Analytics
          </button>
        </nav>

        <div className="proBox">
          <strong>
            👤 Account
          </strong>

          <p
            style={{
              wordBreak:
                'break-all',
            }}
          >
            {user.email}
          </p>

          <button
            onClick={
              handleLogout
            }
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="main">

        {/* ----------------------------------
            CONTENT CALENDAR
        ---------------------------------- */}

        {view ===
          'calendar' && (
          <>
            <header>
              <div>
                <h1>
                  📅 Content Calendar
                </h1>

                <p>
                  Plan and manage your scheduled Pinterest content.
                </p>
              </div>

              <button
                className="purpleButton"
                onClick={() =>
                  setView(
                    'create'
                  )
                }
              >
                + Create Pin
              </button>
            </header>

            <div className="calendarPage">
              {calendarLoading && (
                <div className="projectsStatus">
                  Loading content calendar...
                </div>
              )}

              {calendarError && (
                <div className="projectsError">
                  {calendarError}
                </div>
              )}

              {!calendarLoading && (
                <>
                  <section className="calendarSummary">
                    <div className="calendarStatCard">
                      <span>
                        Scheduled
                      </span>

                      <strong>
                        {
                          scheduledPins.length
                        }
                      </strong>

                      <small>
                        Total scheduled Pins
                      </small>
                    </div>

                    <div className="calendarStatCard">
                      <span>
                        Upcoming
                      </span>

                      <strong>
                        {
                          upcomingScheduledPins.length
                        }
                      </strong>

                      <small>
                        Next scheduled Pins
                      </small>
                    </div>

                    <div className="calendarStatCard">
                      <span>
                        This Month
                      </span>

                      <strong>
                        {
                          scheduledPins.filter(
                            (pin) => {
                              const scheduled =
                                new Date(
                                  pin.scheduled_at!
                                )

                              return (
                                scheduled.getFullYear() ===
                                  calendarMonth.getFullYear() &&
                                scheduled.getMonth() ===
                                  calendarMonth.getMonth()
                              )
                            }
                          ).length
                        }
                      </strong>

                      <small>
                        In {calendarTitle}
                      </small>
                    </div>
                  </section>

                  <section className="calendarLayout">
                    <div className="calendarPanel">
                      <div className="calendarToolbar">
                        <div>
                          <h2>
                            {calendarTitle}
                          </h2>

                          <p>
                            Click a scheduled Pin to open it.
                          </p>
                        </div>

                        <div className="calendarNav">
                          <button
                            onClick={
                              previousCalendarMonth
                            }
                          >
                            ←
                          </button>

                          <button
                            onClick={
                              goToCurrentMonth
                            }
                          >
                            Today
                          </button>

                          <button
                            onClick={
                              nextCalendarMonth
                            }
                          >
                            →
                          </button>
                        </div>
                      </div>

                      <div className="calendarWeekdays">
                        {[
                          'Mon',
                          'Tue',
                          'Wed',
                          'Thu',
                          'Fri',
                          'Sat',
                          'Sun',
                        ].map(
                          (day) => (
                            <div
                              key={
                                day
                              }
                            >
                              {day}
                            </div>
                          )
                        )}
                      </div>

                      <div className="calendarGrid">
                        {calendarDays.map(
                          (
                            day,
                            index
                          ) => (
                            <div
                              key={
                                `${day.date.toISOString()}-${index}`
                              }
                              className={`calendarDay ${
                                day.isCurrentMonth
                                  ? ''
                                  : 'calendarDayMuted'
                              } ${
                                day.isToday
                                  ? 'calendarDayToday'
                                  : ''
                              }`}
                            >
                              <div className="calendarDayNumber">
                                {
                                  day.date.getDate()
                                }
                              </div>

                              <div className="calendarDayPins">
                                {day.pins
                                  .slice(
                                    0,
                                    3
                                  )
                                  .map(
                                    (pin) => (
                                      <button
                                        key={
                                          pin.id
                                        }
                                        className="calendarPin"
                                        onClick={() =>
                                          openSavedPin(
                                            pin
                                          )
                                        }
                                        title={
                                          pin.title
                                        }
                                      >
                                        {pin.image_url && (
                                          <span
                                            className="calendarPinThumb"
                                            style={{
                                              backgroundImage:
                                                `url("${pin.image_url}")`,
                                            }}
                                          />
                                        )}

                                        <span className="calendarPinText">
                                          {new Date(
                                            pin.scheduled_at!
                                          ).toLocaleTimeString(
                                            [],
                                            {
                                              hour:
                                                '2-digit',
                                              minute:
                                                '2-digit',
                                            }
                                          )}{' '}
                                          {
                                            pin.title
                                          }
                                        </span>
                                      </button>
                                    )
                                  )}

                                {day.pins.length >
                                  3 && (
                                  <small className="calendarMore">
                                    +
                                    {day.pins.length -
                                      3}{' '}
                                    more
                                  </small>
                                )}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>

                    <aside className="calendarUpcomingPanel">
                      <div className="calendarUpcomingHeader">
                        <div>
                          <h2>
                            Upcoming Pins
                          </h2>

                          <p>
                            Your next scheduled content.
                          </p>
                        </div>
                      </div>

                      {upcomingScheduledPins.length ===
                      0 ? (
                        <div className="calendarEmpty">
                          <div>
                            📅
                          </div>

                          <h3>
                            Nothing scheduled
                          </h3>

                          <p>
                            Schedule one of your saved Pins from Projects.
                          </p>

                          <button
                            onClick={
                              openProjects
                            }
                          >
                            Go to Projects
                          </button>
                        </div>
                      ) : (
                        <div className="calendarUpcomingList">
                          {upcomingScheduledPins.map(
                            (pin) => (
                              <article
                                className="calendarUpcomingCard"
                                key={
                                  pin.id
                                }
                              >
                                <div
                                  className="calendarUpcomingImage"
                                  style={{
                                    backgroundImage:
                                      pin.image_url
                                        ? `url("${pin.image_url}")`
                                        : undefined,
                                  }}
                                />

                                <div className="calendarUpcomingContent">
                                  <span className="calendarStatusBadge">
                                    Scheduled
                                  </span>

                                  <h3>
                                    {
                                      pin.title
                                    }
                                  </h3>

                                  <p>
                                    {new Date(
                                      pin.scheduled_at!
                                    ).toLocaleString(
                                      [],
                                      {
                                        dateStyle:
                                          'medium',
                                        timeStyle:
                                          'short',
                                      }
                                    )}
                                  </p>

                                  <div className="calendarUpcomingActions">
                                    <button
                                      onClick={() =>
                                        openSavedPin(
                                          pin
                                        )
                                      }
                                    >
                                      Open
                                    </button>

                                    <button
                                      onClick={() =>
                                        openScheduleModal(
                                          pin
                                        )
                                      }
                                    >
                                      Reschedule
                                    </button>

                                    <button
                                      className="calendarRemoveButton"
                                      onClick={() =>
                                        unschedulePin(
                                          pin
                                        )
                                      }
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              </article>
                            )
                          )}
                        </div>
                      )}
                    </aside>
                  </section>
                </>
              )}
            </div>
          </>
        )}

        {/* ----------------------------------
            ANALYTICS
        ---------------------------------- */}

        {view ===
          'analytics' && (
          <>
            <header>
              <div>
                <h1>
                  ◫ Analytics
                </h1>

                <p>
                  Understand your PinGenie content activity and creative patterns.
                </p>
              </div>

              <button
                className="purpleButton"
                onClick={() =>
                  setView(
                    'create'
                  )
                }
              >
                + Create Pin
              </button>
            </header>

            <div className="analyticsPage">
              {analyticsLoading && (
                <div className="projectsStatus">
                  Loading analytics...
                </div>
              )}

              {analyticsError && (
                <div className="projectsError">
                  {analyticsError}
                </div>
              )}

              {!analyticsLoading && (
                <>
                  <section className="analyticsStats">
                    <div className="analyticsStatCard">
                      <div className="analyticsStatIcon">
                        ▣
                      </div>

                      <div>
                        <span>
                          Total Pins
                        </span>

                        <strong>
                          {
                            savedPins.length
                          }
                        </strong>

                        <small>
                          All saved Pins
                        </small>
                      </div>
                    </div>

                    <div className="analyticsStatCard">
                      <div className="analyticsStatIcon">
                        ↗
                      </div>

                      <div>
                        <span>
                          Pins This Month
                        </span>

                        <strong>
                          {
                            pinsThisMonth
                          }
                        </strong>

                        <small>
                          Current month
                        </small>
                      </div>
                    </div>

                    <div className="analyticsStatCard">
                      <div className="analyticsStatIcon">
                        ◇
                      </div>

                      <div>
                        <span>
                          Most Used Style
                        </span>

                        <strong className="analyticsTextValue">
                          {
                            mostUsedStyle
                          }
                        </strong>

                        <small>
                          Your most common design style
                        </small>
                      </div>
                    </div>

                    <div className="analyticsStatCard">
                      <div className="analyticsStatIcon">
                        ≈
                      </div>

                      <div>
                        <span>
                          Avg. Pins / Week
                        </span>

                        <strong>
                          {
                            averagePinsPerWeek
                          }
                        </strong>

                        <small>
                          Based on your saved activity
                        </small>
                      </div>
                    </div>
                  </section>

                  <section className="analyticsMainGrid">
                    <div className="analyticsPanel">
                      <div className="analyticsPanelHeader">
                        <div>
                          <h2>
                            Monthly Activity
                          </h2>

                          <p>
                            Saved Pins over the last 6 months.
                          </p>
                        </div>
                      </div>

                      {savedPins.length ===
                      0 ? (
                        <div className="analyticsEmpty">
                          <div>
                            ↗
                          </div>

                          <h3>
                            No activity yet
                          </h3>

                          <p>
                            Save Pins to start building your analytics.
                          </p>
                        </div>
                      ) : (
                        <div className="analyticsChart">
                          {monthlyActivity.map(
                            (month) => (
                              <div
                                className="analyticsBarItem"
                                key={
                                  month.label
                                }
                              >
                                <div className="analyticsBarValue">
                                  {
                                    month.count
                                  }
                                </div>

                                <div className="analyticsBarTrack">
                                  <div
                                    className="analyticsBar"
                                    style={{
                                      height: `${
                                        month.count ===
                                        0
                                          ? 4
                                          : Math.max(
                                              12,
                                              (
                                                month.count /
                                                maxMonthlyCount
                                              ) *
                                                100
                                            )
                                      }%`,
                                    }}
                                  />
                                </div>

                                <span>
                                  {
                                    month.label
                                  }
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </div>

                    <div className="analyticsPanel">
                      <div className="analyticsPanelHeader">
                        <div>
                          <h2>
                            Pins by Style
                          </h2>

                          <p>
                            See which visual styles you use most.
                          </p>
                        </div>
                      </div>

                      {stylesSorted.length ===
                      0 ? (
                        <div className="analyticsEmpty analyticsEmptySmall">
                          <div>
                            ◇
                          </div>

                          <h3>
                            No style data
                          </h3>

                          <p>
                            Saved Pins will appear here.
                          </p>
                        </div>
                      ) : (
                        <div className="analyticsStyleList">
                          {stylesSorted.map(
                            ([
                              styleName,
                              count,
                            ]) => (
                              <div
                                className="analyticsStyleItem"
                                key={
                                  styleName
                                }
                              >
                                <div className="analyticsStyleTop">
                                  <span>
                                    {
                                      styleName
                                    }
                                  </span>

                                  <strong>
                                    {
                                      count
                                    }
                                  </strong>
                                </div>

                                <div className="analyticsStyleTrack">
                                  <div
                                    className="analyticsStyleFill"
                                    style={{
                                      width: `${
                                        maxStyleCount >
                                        0
                                          ? (
                                              count /
                                              maxStyleCount
                                            ) *
                                            100
                                          : 0
                                      }%`,
                                    }}
                                  />
                                </div>

                                <small>
                                  {savedPins.length >
                                  0
                                    ? Math.round(
                                        (
                                          count /
                                          savedPins.length
                                        ) *
                                          100
                                      )
                                    : 0}
                                  % of your Pins
                                </small>
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </section>

                  <section className="analyticsBottomGrid">
                    <div className="analyticsPanel">
                      <div className="analyticsPanelHeader">
                        <div>
                          <h2>
                            Recent Activity
                          </h2>

                          <p>
                            Your latest saved Pins.
                          </p>
                        </div>

                        <button
                          className="dashboardTextButton"
                          onClick={
                            openProjects
                          }
                        >
                          View projects →
                        </button>
                      </div>

                      {recentActivity.length ===
                      0 ? (
                        <div className="analyticsEmpty analyticsEmptySmall">
                          <div>
                            ▣
                          </div>

                          <h3>
                            No recent Pins
                          </h3>

                          <p>
                            Your saved activity will show here.
                          </p>
                        </div>
                      ) : (
                        <div className="analyticsActivityList">
                          {recentActivity.map(
                            (pin) => (
                              <button
                                key={
                                  pin.id
                                }
                                className="analyticsActivityItem"
                                onClick={() =>
                                  openSavedPin(
                                    pin
                                  )
                                }
                              >
                                <div
                                  className="analyticsActivityImage"
                                  style={{
                                    backgroundImage:
                                      pin.image_url
                                        ? `url("${pin.image_url}")`
                                        : undefined,
                                  }}
                                />

                                <div className="analyticsActivityContent">
                                  <strong>
                                    {
                                      pin.title
                                    }
                                  </strong>

                                  <span>
                                    {
                                      pin.style
                                    }
                                  </span>
                                </div>

                                <small>
                                  {new Date(
                                    pin.created_at
                                  ).toLocaleDateString()}
                                </small>
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>

                    <div className="analyticsPanel">
                      <div className="analyticsPanelHeader">
                        <div>
                          <h2>
                            Content Insights
                          </h2>

                          <p>
                            Quick insights based on your saved Pins.
                          </p>
                        </div>
                      </div>

                      <div className="analyticsInsights">
                        <div className="analyticsInsightCard">
                          <span>
                            Most used style
                          </span>

                          <strong>
                            {
                              mostUsedStyle
                            }
                          </strong>
                        </div>

                        <div className="analyticsInsightCard">
                          <span>
                            Active styles
                          </span>

                          <strong>
                            {
                              stylesSorted.length
                            }
                          </strong>
                        </div>

                        <div className="analyticsInsightCard">
                          <span>
                            Current month share
                          </span>

                          <strong>
                            {savedPins.length >
                            0
                              ? Math.round(
                                  (
                                    pinsThisMonth /
                                    savedPins.length
                                  ) *
                                    100
                                )
                              : 0}
                            %
                          </strong>
                        </div>

                        <div className="analyticsInsightCard">
                          <span>
                            Active weeks
                          </span>

                          <strong>
                            {
                              weeksActive
                            }
                          </strong>
                        </div>
                      </div>

                      <button
                        className="analyticsCreateButton"
                        onClick={() =>
                          setView(
                            'create'
                          )
                        }
                      >
                        ✦ Create another Pin
                      </button>
                    </div>
                  </section>
                </>
              )}
            </div>
          </>
        )}

        {/* ----------------------------------
            DASHBOARD
        ---------------------------------- */}

        {view ===
          'dashboard' && (
          <>
            <header>
              <div>
                <h1>
                  ⌂ Dashboard
                </h1>

                <p>
                  Welcome back. Here is your PinGenie overview.
                </p>
              </div>

              <button
                className="purpleButton"
                onClick={() =>
                  setView(
                    'create'
                  )
                }
              >
                + Create Pin
              </button>
            </header>

            <div className="dashboardPage">
              {dashboardLoading && (
                <div className="projectsStatus">
                  Loading dashboard...
                </div>
              )}

              {dashboardError && (
                <div className="projectsError">
                  {dashboardError}
                </div>
              )}

              {!dashboardLoading && (
                <>
                  <section className="dashboardStats">
                    <div className="dashboardStatCard">
                      <div className="dashboardStatIcon">
                        ▣
                      </div>

                      <div>
                        <span>
                          Total Pins
                        </span>

                        <strong>
                          {
                            savedPins.length
                          }
                        </strong>
                      </div>
                    </div>

                    <div className="dashboardStatCard">
                      <div className="dashboardStatIcon">
                        ↗
                      </div>

                      <div>
                        <span>
                          Pins This Month
                        </span>

                        <strong>
                          {
                            pinsThisMonth
                          }
                        </strong>
                      </div>
                    </div>

                    <div className="dashboardStatCard">
                      <div className="dashboardStatIcon">
                        ◇
                      </div>

                      <div>
                        <span>
                          Brand Kit
                        </span>

                        <strong className="dashboardStatusText">
                          {brandKit
                            ? brandName ||
                              'Active'
                            : 'Not set'}
                        </strong>
                      </div>
                    </div>

                    <div className="dashboardStatCard">
                      <div className="dashboardStatIcon">
                        ♥
                      </div>

                      <div>
                        <span>
                          Favorite Templates
                        </span>

                        <strong>
                          {
                            favoriteTemplateIds.length
                          }
                        </strong>
                      </div>
                    </div>
                  </section>

                  <section className="dashboardMainGrid">
                    <div className="dashboardPanel">
                      <div className="dashboardPanelHeader">
                        <div>
                          <h2>
                            Recent Projects
                          </h2>

                          <p>
                            Your latest saved Pins.
                          </p>
                        </div>

                        <button
                          className="dashboardTextButton"
                          onClick={
                            openProjects
                          }
                        >
                          View all →
                        </button>
                      </div>

                      {recentPins.length ===
                      0 ? (
                        <div className="dashboardEmpty">
                          <div>
                            ▣
                          </div>

                          <h3>
                            No Pins yet
                          </h3>

                          <p>
                            Create and save your first Pin.
                          </p>

                          <button
                            className="purpleButton"
                            onClick={() =>
                              setView(
                                'create'
                              )
                            }
                          >
                            Create Pin
                          </button>
                        </div>
                      ) : (
                        <div className="dashboardRecentGrid">
                          {recentPins.map(
                            (pin) => (
                              <article
                                className="dashboardRecentCard"
                                key={
                                  pin.id
                                }
                                onClick={() =>
                                  openSavedPin(
                                    pin
                                  )
                                }
                              >
                                <div
                                  className="dashboardRecentImage"
                                  style={{
                                    backgroundImage: `
                                      linear-gradient(
                                        to bottom,
                                        rgba(0,0,0,0.05),
                                        rgba(0,0,0,0.55)
                                      ),
                                      url("${pin.image_url || ''}")
                                    `,
                                  }}
                                >
                                  <span>
                                    {
                                      pin.style
                                    }
                                  </span>

                                  <h3
                                    style={{
                                      fontFamily:
                                        primaryFont,
                                    }}
                                  >
                                    {
                                      pin.overlay_text
                                    }
                                  </h3>
                                </div>

                                <div className="dashboardRecentContent">
                                  <strong>
                                    {
                                      pin.title
                                    }
                                  </strong>

                                  <small>
                                    {new Date(
                                      pin.created_at
                                    ).toLocaleDateString()}
                                  </small>
                                </div>
                              </article>
                            )
                          )}
                        </div>
                      )}
                    </div>

                    <div className="dashboardSideColumn">
                      <div className="dashboardPanel">
                        <div className="dashboardPanelHeader">
                          <div>
                            <h2>
                              Quick Actions
                            </h2>

                            <p>
                              Jump straight into your workflow.
                            </p>
                          </div>
                        </div>

                        <div className="dashboardQuickActions">
                          <button
                            onClick={() =>
                              setView(
                                'create'
                              )
                            }
                          >
                            <span>
                              ✦
                            </span>

                            <div>
                              <strong>
                                Create Pin
                              </strong>

                              <small>
                                Generate 3 new Pinterest variants
                              </small>
                            </div>

                            <b>
                              →
                            </b>
                          </button>

                          <button
                            onClick={
                              openTemplates
                            }
                          >
                            <span>
                              ▦
                            </span>

                            <div>
                              <strong>
                                Templates
                              </strong>

                              <small>
                                Choose or favorite a design
                              </small>
                            </div>

                            <b>
                              →
                            </b>
                          </button>

                          <button
                            onClick={
                              openBrandKit
                            }
                          >
                            <span>
                              ◇
                            </span>

                            <div>
                              <strong>
                                Brand Kit
                              </strong>

                              <small>
                                Manage your brand style
                              </small>
                            </div>

                            <b>
                              →
                            </b>
                          </button>

                          <button
                            onClick={
                              openProjects
                            }
                          >
                            <span>
                              ▣
                            </span>

                            <div>
                              <strong>
                                Projects
                              </strong>

                              <small>
                                View your saved Pins
                              </small>
                            </div>

                            <b>
                              →
                            </b>
                          </button>

                          <button
                            onClick={
                              openCalendar
                            }
                          >
                            <span>
                              📅
                            </span>

                            <div>
                              <strong>
                                Content Calendar
                              </strong>

                              <small>
                                Plan your scheduled Pins
                              </small>
                            </div>

                            <b>
                              →
                            </b>
                          </button>
                        </div>
                      </div>

                      <div className="dashboardPanel">
                        <div className="dashboardPanelHeader">
                          <div>
                            <h2>
                              Brand Overview
                            </h2>

                            <p>
                              Your current design settings.
                            </p>
                          </div>
                        </div>

                        {brandKit ? (
                          <div className="dashboardBrandCard">
                            <div
                              className="dashboardBrandLogo"
                              style={{
                                background:
                                  primaryColor,
                              }}
                            >
                              {logoUrl ? (
                                <img
                                  src={
                                    logoUrl
                                  }
                                  alt={
                                    brandName
                                  }
                                />
                              ) : (
                                <span
                                  style={{
                                    fontFamily:
                                      primaryFont,
                                  }}
                                >
                                  {brandName
                                    .charAt(
                                      0
                                    )
                                    .toUpperCase() ||
                                    'B'}
                                </span>
                              )}
                            </div>

                            <div>
                              <h3
                                style={{
                                  fontFamily:
                                    primaryFont,
                                }}
                              >
                                {brandName ||
                                  'Your Brand'}
                              </h3>

                              <p
                                style={{
                                  fontFamily:
                                    secondaryFont,
                                }}
                              >
                                {
                                  brandTone
                                }
                              </p>
                            </div>

                            <div className="dashboardBrandColors">
                              <span
                                style={{
                                  background:
                                    primaryColor,
                                }}
                              />

                              <span
                                style={{
                                  background:
                                    secondaryColor,
                                }}
                              />
                            </div>

                            <button
                              onClick={
                                openBrandKit
                              }
                            >
                              Edit Brand Kit
                            </button>
                          </div>
                        ) : (
                          <div className="dashboardBrandEmpty">
                            <div>
                              ◇
                            </div>

                            <h3>
                              No Brand Kit yet
                            </h3>

                            <p>
                              Add your colors, tone, fonts and default CTA.
                            </p>

                            <button
                              onClick={
                                openBrandKit
                              }
                            >
                              Create Brand Kit
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </section>
                </>
              )}
            </div>
          </>
        )}

        {/* ----------------------------------
            TEMPLATES
        ---------------------------------- */}

        {view ===
          'templates' && (
          <>
            <header>
              <div>
                <h1>
                  ▦ Templates
                </h1>

                <p>
                  Choose a design style and save your favorite templates.
                </p>
              </div>

              <button
                className="purpleButton"
                onClick={() =>
                  setView(
                    'create'
                  )
                }
              >
                + Create Pin
              </button>
            </header>

            <div className="templatesPage">
              <div className="templatesIntro">
                <div>
                  <h2>
                    Start with a template
                  </h2>

                  <p>
                    Templates automatically set your Pin style, tone, CTA and design colors.
                  </p>
                </div>

                <div className="templateFilters">
                  <button
                    className={
                      templateFilter ===
                      'all'
                        ? 'templateFilterActive'
                        : ''
                    }
                    onClick={() =>
                      setTemplateFilter(
                        'all'
                      )
                    }
                  >
                    All Templates
                  </button>

                  <button
                    className={
                      templateFilter ===
                      'favorites'
                        ? 'templateFilterActive'
                        : ''
                    }
                    onClick={() =>
                      setTemplateFilter(
                        'favorites'
                      )
                    }
                  >
                    ♥ Favorites{' '}
                    <span>
                      {
                        favoriteTemplateIds.length
                      }
                    </span>
                  </button>
                </div>
              </div>

              {favoritesLoading && (
                <div className="projectsStatus">
                  Loading favorite templates...
                </div>
              )}

              {favoriteError && (
                <div className="projectsError">
                  {favoriteError}
                </div>
              )}

              {!favoritesLoading &&
                templateFilter ===
                  'favorites' &&
                visibleTemplates.length ===
                  0 && (
                  <div className="emptyFavorites">
                    <div className="emptyFavoritesIcon">
                      ♡
                    </div>

                    <h2>
                      No favorite templates yet
                    </h2>

                    <p>
                      Click the heart on a template to save it to your favorites.
                    </p>

                    <button
                      className="useTemplateButton"
                      onClick={() =>
                        setTemplateFilter(
                          'all'
                        )
                      }
                    >
                      Browse all templates
                    </button>
                  </div>
                )}

              {!favoritesLoading &&
                visibleTemplates.length >
                  0 && (
                  <div className="templatesGrid">
                    {visibleTemplates.map(
                      (template) => {
                        const isFavorite =
                          favoriteTemplateIds.includes(
                            template.id
                          )

                        const isToggling =
                          togglingFavoriteId ===
                          template.id

                        return (
                          <article
                            className={`templateCard ${
                              activeTemplate
                                ?.id ===
                              template.id
                                ? 'activeTemplateCard'
                                : ''
                            }`}
                            key={
                              template.id
                            }
                          >
                            <div
                              className="templatePreview"
                              style={{
                                background:
                                  template.previewBackground,

                                color:
                                  template.previewText,
                              }}
                            >
                              <button
                                type="button"
                                className={`templateFavoriteButton ${
                                  isFavorite
                                    ? 'templateFavoriteActive'
                                    : ''
                                }`}
                                onClick={(
                                  event
                                ) => {
                                  event.stopPropagation()

                                  toggleFavoriteTemplate(
                                    template.id
                                  )
                                }}
                                disabled={
                                  isToggling
                                }
                                title={
                                  isFavorite
                                    ? 'Remove from favorites'
                                    : 'Add to favorites'
                                }
                                aria-label={
                                  isFavorite
                                    ? `Remove ${template.name} from favorites`
                                    : `Add ${template.name} to favorites`
                                }
                              >
                                {isToggling
                                  ? '…'
                                  : isFavorite
                                    ? '♥'
                                    : '♡'}
                              </button>

                              <span className="templatePreviewCategory">
                                {
                                  template.category
                                }
                              </span>

                              <div className="templatePreviewContent">
                                <small>
                                  PINGENIE
                                </small>

                                <h2>
                                  Create Pins that stand out
                                </h2>

                                <span
                                  className="templatePreviewCta"
                                  style={{
                                    background:
                                      template.secondaryColor,

                                    color:
                                      template.id ===
                                      'bold-impact'
                                        ? '#111'
                                        : undefined,
                                  }}
                                >
                                  {
                                    template.cta
                                  }
                                </span>
                              </div>
                            </div>

                            <div className="templateCardContent">
                              <div className="templateCardTop">
                                <div>
                                  <h3>
                                    {
                                      template.name
                                    }
                                  </h3>

                                  <span className="templateCategory">
                                    {
                                      template.category
                                    }
                                  </span>
                                </div>

                                <div className="templateBadges">
                                  {isFavorite && (
                                    <span className="templateFavoriteBadge">
                                      ♥ Favorite
                                    </span>
                                  )}

                                  {activeTemplate
                                    ?.id ===
                                    template.id && (
                                    <span className="templateSelectedBadge">
                                      Active
                                    </span>
                                  )}
                                </div>
                              </div>

                              <p>
                                {
                                  template.description
                                }
                              </p>

                              <div className="templateDetails">
                                <span>
                                  Style:{' '}
                                  <strong>
                                    {
                                      template.style
                                    }
                                  </strong>
                                </span>

                                <span>
                                  Tone:{' '}
                                  <strong>
                                    {
                                      template.tone
                                    }
                                  </strong>
                                </span>
                              </div>

                              <div className="templateColors">
                                <span
                                  style={{
                                    background:
                                      template.primaryColor,
                                  }}
                                />

                                <span
                                  style={{
                                    background:
                                      template.secondaryColor,
                                  }}
                                />
                              </div>

                              <button
                                className="useTemplateButton"
                                onClick={() =>
                                  applyTemplate(
                                    template
                                  )
                                }
                              >
                                {activeTemplate
                                  ?.id ===
                                template.id
                                  ? 'Use Again'
                                  : 'Use Template →'}
                              </button>
                            </div>
                          </article>
                        )
                      }
                    )}
                  </div>
                )}
            </div>
          </>
        )}

        {/* ----------------------------------
            BRAND KIT
        ---------------------------------- */}

        {view ===
          'brandkit' && (
          <>
            <header>
              <div>
                <h1>
                  ◇ Brand Kit
                </h1>

                <p>
                  Create a consistent brand style for your Pins.
                </p>
              </div>

              <button
                className="purpleButton"
                onClick={
                  saveBrandKit
                }
                disabled={
                  brandSaving
                }
              >
                {brandSaving
                  ? 'Saving...'
                  : 'Save Brand Kit'}
              </button>
            </header>

            <div className="brandKitPage">
              {brandLoading ? (
                <div className="projectsStatus">
                  Loading your Brand Kit...
                </div>
              ) : (
                <div className="brandKitLayout">
                  <section className="brandKitCard">
                    <h2>
                      Brand Identity
                    </h2>

                    <p className="sectionDescription">
                      These settings help keep your Pinterest content consistent.
                    </p>

                    <label>
                      Brand Name
                    </label>

                    <input
                      value={
                        brandName
                      }
                      onChange={(e) =>
                        setBrandName(
                          e.target.value
                        )
                      }
                      placeholder="PinGenie"
                    />

                    <label>
                      Website
                    </label>

                    <input
                      value={
                        brandWebsite
                      }
                      onChange={(e) =>
                        setBrandWebsite(
                          e.target.value
                        )
                      }
                      placeholder="https://example.com"
                    />

                    <label>
                      Logo URL
                    </label>

                    <input
                      value={
                        logoUrl
                      }
                      onChange={(e) =>
                        setLogoUrl(
                          e.target.value
                        )
                      }
                      placeholder="https://..."
                    />

                    <label>
                      Tone of Voice
                    </label>

                    <select
                      value={
                        brandTone
                      }
                      onChange={(e) =>
                        setBrandTone(
                          e.target.value
                        )
                      }
                    >
                      <option>
                        Motivational
                      </option>

                      <option>
                        Friendly
                      </option>

                      <option>
                        Professional
                      </option>

                      <option>
                        Luxury
                      </option>

                      <option>
                        Educational
                      </option>
                    </select>

                    <label>
                      Primary Font
                    </label>

                    <select
                      value={
                        primaryFont
                      }
                      onChange={(e) =>
                        setPrimaryFont(
                          e.target.value
                        )
                      }
                      style={{
                        fontFamily:
                          primaryFont,
                      }}
                    >
                      {fontOptions.map(
                        (font) => (
                          <option
                            key={
                              font
                            }
                            value={
                              font
                            }
                            style={{
                              fontFamily:
                                font,
                            }}
                          >
                            {
                              font
                            }
                          </option>
                        )
                      )}
                    </select>

                    <label>
                      Secondary Font
                    </label>

                    <select
                      value={
                        secondaryFont
                      }
                      onChange={(e) =>
                        setSecondaryFont(
                          e.target.value
                        )
                      }
                      style={{
                        fontFamily:
                          secondaryFont,
                      }}
                    >
                      {fontOptions.map(
                        (font) => (
                          <option
                            key={
                              font
                            }
                            value={
                              font
                            }
                            style={{
                              fontFamily:
                                font,
                            }}
                          >
                            {
                              font
                            }
                          </option>
                        )
                      )}
                    </select>

                    <label>
                      Default CTA
                    </label>

                    <input
                      value={
                        defaultCta
                      }
                      onChange={(e) =>
                        setDefaultCta(
                          e.target.value
                        )
                      }
                      placeholder="Save this for later!"
                      style={{
                        fontFamily:
                          secondaryFont,
                      }}
                    />
                  </section>

                  <section className="brandKitCard">
                    <h2>
                      Brand Colors
                    </h2>

                    <p className="sectionDescription">
                      Choose the colors and typography you want to use across your brand.
                    </p>

                    <div className="brandColorRow">
                      <div>
                        <label>
                          Primary Color
                        </label>

                        <input
                          type="color"
                          value={
                            primaryColor
                          }
                          onChange={(e) =>
                            setPrimaryColor(
                              e.target.value
                            )
                          }
                        />
                      </div>

                      <input
                        value={
                          primaryColor
                        }
                        onChange={(e) =>
                          setPrimaryColor(
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div className="brandColorRow">
                      <div>
                        <label>
                          Secondary Color
                        </label>

                        <input
                          type="color"
                          value={
                            secondaryColor
                          }
                          onChange={(e) =>
                            setSecondaryColor(
                              e.target.value
                            )
                          }
                        />
                      </div>

                      <input
                        value={
                          secondaryColor
                        }
                        onChange={(e) =>
                          setSecondaryColor(
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div
                      className="brandPreview"
                      style={{
                        background:
                          primaryColor,
                      }}
                    >
                      {logoUrl && (
                        <img
                          src={
                            logoUrl
                          }
                          alt=""
                          className="brandPreviewLogo"
                        />
                      )}

                      <span
                        style={{
                          fontFamily:
                            secondaryFont,
                        }}
                      >
                        {brandName ||
                          'YOUR BRAND'}
                      </span>

                      <h2
                        style={{
                          fontFamily:
                            primaryFont,
                        }}
                      >
                        Your Pinterest Pin
                      </h2>

                      <button
                        style={{
                          background:
                            secondaryColor,

                          fontFamily:
                            secondaryFont,
                        }}
                      >
                        {defaultCta ||
                          'Save this Pin'}
                      </button>
                    </div>

                    <div
                      style={{
                        marginTop:
                          '16px',

                        padding:
                          '14px',

                        border:
                          '1px solid #ececf1',

                        borderRadius:
                          '10px',

                        background:
                          '#fafafa',
                      }}
                    >
                      <small
                        style={{
                          display:
                            'block',

                          marginBottom:
                            '6px',

                          color:
                            '#777',
                        }}
                      >
                        Typography preview
                      </small>

                      <strong
                        style={{
                          display:
                            'block',

                          fontFamily:
                            primaryFont,

                          fontSize:
                            '21px',
                        }}
                      >
                        {primaryFont}
                      </strong>

                      <span
                        style={{
                          display:
                            'block',

                          marginTop:
                            '7px',

                          fontFamily:
                            secondaryFont,

                          color:
                            '#666',
                        }}
                      >
                        {secondaryFont} — Supporting text and calls to action.
                      </span>
                    </div>

                    <button
                      className="applyBrandButton"
                      onClick={
                        applyBrandKit
                      }
                    >
                      Apply Brand Kit to Create Pin
                    </button>
                  </section>
                </div>
              )}

              {brandError && (
                <div className="projectsError">
                  {brandError}
                </div>
              )}

              {brandMessage && (
                <p className="saveMessage">
                  {brandMessage}
                </p>
              )}
            </div>
          </>
        )}

        {/* ----------------------------------
            PROJECTS
        ---------------------------------- */}

        {view ===
          'projects' && (
          <>
            <header>
              <div>
                <h1>
                  ▣ Projects
                </h1>

                <p>
                  Your saved Pinterest Pins.
                </p>
              </div>

              <div className="projectsHeaderActions">
                <button
                  className="csvExportButton"
                  onClick={exportAllPinsCsv}
                  disabled={savedPins.length === 0}
                >
                  ⇩ Export CSV
                </button>

                <button
                  className="purpleButton"
                  onClick={() =>
                    setView(
                      'create'
                    )
                  }
                >
                  + Create Pin
                </button>
              </div>
            </header>

            <div className="projectsPage">
              {projectsLoading && (
                <div className="projectsStatus">
                  Loading your Pins...
                </div>
              )}

              {projectsError && (
                <div className="projectsError">
                  {projectsError}
                </div>
              )}

              {!projectsLoading &&
                !projectsError &&
                savedPins.length ===
                  0 && (
                  <div className="emptyProjects">
                    <div className="emptyProjectsIcon">
                      ▣
                    </div>

                    <h2>
                      No saved Pins yet
                    </h2>

                    <p>
                      Create and save a Pin to see it here.
                    </p>

                    <button
                      className="purpleButton"
                      onClick={() =>
                        setView(
                          'create'
                        )
                      }
                    >
                      Create your first Pin
                    </button>
                  </div>
                )}

              {!projectsLoading &&
                savedPins.length >
                  0 && (
                  <div className="projectsContent">
                    {campaignGroups.length > 0 && (
                      <section className="campaignSection">
                        <div className="projectsSectionHeader">
                          <div>
                            <h2>
                              Campaigns
                            </h2>
                            <p>
                              Multiple Pins grouped under the same topic.
                            </p>
                          </div>

                          <span className="campaignCountBadge">
                            {campaignCount}{' '}
                            {campaignCount === 1
                              ? 'campaign'
                              : 'campaigns'}
                          </span>
                        </div>

                        <div className="campaignGrid">
                          {campaignGroups.map(
                            (campaignPins) => {
                              const firstPin =
                                campaignPins[0]

                              return (
                                <article
                                  className="campaignCard"
                                  key={
                                    firstPin.campaign_id!
                                  }
                                >
                                  <div className="campaignPreviewGrid">
                                    {campaignPins
                                      .slice(0, 3)
                                      .map(
                                        (pin) => (
                                          <div
                                            key={pin.id}
                                            className="campaignPreviewImage"
                                            style={{
                                              backgroundImage:
                                                pin.image_url
                                                  ? `linear-gradient(to bottom, rgba(0,0,0,0.02), rgba(0,0,0,0.38)), url("${pin.image_url}")`
                                                  : undefined,
                                            }}
                                          >
                                            <span>
                                              {pin.variant_number || ''}
                                            </span>
                                          </div>
                                        )
                                      )}
                                  </div>

                                  <div className="campaignCardContent">
                                    <div className="campaignCardMeta">
                                      <span className="campaignBadge">
                                        Campaign
                                      </span>

                                      <small>
                                        {new Date(
                                          firstPin.created_at
                                        ).toLocaleDateString()}
                                      </small>
                                    </div>

                                    <h3>
                                      {firstPin.campaign_name ||
                                        firstPin.topic}
                                    </h3>

                                    <p>
                                      {campaignPins.length}{' '}
                                      Pins for{' '}
                                      <strong>
                                        {firstPin.topic}
                                      </strong>
                                    </p>

                                    <div className="campaignMiniList">
                                      {campaignPins.map(
                                        (pin) => (
                                          <div
                                            key={pin.id}
                                            className="campaignMiniItem"
                                          >
                                            <span>
                                              #{pin.variant_number || '-'}
                                            </span>
                                            <strong>
                                              {pin.title}
                                            </strong>
                                            {pin.status === 'scheduled' && (
                                              <small>
                                                📅 Scheduled
                                              </small>
                                            )}
                                          </div>
                                        )
                                      )}
                                    </div>

                                    <div className="campaignCardActions">
                                      <button
                                        className="campaignCsvButton"
                                        onClick={() =>
                                          exportCampaignCsv(
                                            campaignPins
                                          )
                                        }
                                      >
                                        ⇩ Export CSV
                                      </button>

                                      <button
                                        className="campaignOpenButton"
                                        onClick={() =>
                                          openCampaign(
                                            campaignPins
                                          )
                                        }
                                      >
                                        Open Campaign →
                                      </button>
                                    </div>
                                  </div>
                                </article>
                              )
                            }
                          )}
                        </div>
                      </section>
                    )}

                    {standalonePins.length > 0 && (
                      <section className="standaloneSection">
                        <div className="projectsSectionHeader">
                          <div>
                            <h2>
                              Individual Pins
                            </h2>
                            <p>
                              Pins saved separately outside a campaign.
                            </p>
                          </div>
                        </div>

                        <div className="projectsGrid">
                          {standalonePins.map(
                            (pin) => (
                              <article
                                className="projectCard"
                                key={pin.id}
                              >
                                <div
                                  className="projectImage"
                                  style={{
                                    backgroundImage: `
                                      linear-gradient(
                                        to bottom,
                                        rgba(0,0,0,0.04),
                                        rgba(0,0,0,0.62)
                                      ),
                                      url("${pin.image_url || ''}")
                                    `,
                                  }}
                                >
                                  <div className="projectOverlay">
                                    <h2
                                      style={{
                                        fontFamily:
                                          primaryFont,
                                      }}
                                    >
                                      {pin.overlay_text}
                                    </h2>

                                    <span
                                      style={{
                                        fontFamily:
                                          secondaryFont,
                                      }}
                                    >
                                      {pin.cta}
                                    </span>
                                  </div>
                                </div>

                                <div className="projectContent">
                                  <div className="projectMeta">
                                    <div className="projectMetaLeft">
                                      <span className="projectStyle">
                                        {pin.style}
                                      </span>

                                      {pin.status ===
                                        'scheduled' && (
                                        <span className="projectScheduledBadge">
                                          📅 Scheduled
                                        </span>
                                      )}
                                    </div>

                                    <small>
                                      {pin.scheduled_at
                                        ? new Date(
                                            pin.scheduled_at
                                          ).toLocaleString(
                                            [],
                                            {
                                              dateStyle:
                                                'short',
                                              timeStyle:
                                                'short',
                                            }
                                          )
                                        : new Date(
                                            pin.created_at
                                          ).toLocaleDateString()}
                                    </small>
                                  </div>

                                  <h3>
                                    {pin.title}
                                  </h3>

                                  <p>
                                    {pin.description}
                                  </p>

                                  <div className="projectActions">
                                    <button
                                      onClick={() =>
                                        openSavedPin(pin)
                                      }
                                    >
                                      ✎ Open
                                    </button>

                                    <button
                                      onClick={() =>
                                        downloadSavedPin(
                                          pin
                                        )
                                      }
                                      disabled={
                                        projectDownloadingId ===
                                        pin.id
                                      }
                                    >
                                      {projectDownloadingId ===
                                      pin.id
                                        ? 'Downloading...'
                                        : '↓ Download'}
                                    </button>

                                    <button
                                      onClick={() =>
                                        openScheduleModal(
                                          pin
                                        )
                                      }
                                    >
                                      {pin.status ===
                                      'scheduled'
                                        ? '📅 Reschedule'
                                        : '📅 Schedule'}
                                    </button>

                                    {pin.status ===
                                    'scheduled' ? (
                                      <button
                                        className="unscheduleButton"
                                        onClick={() =>
                                          unschedulePin(
                                            pin
                                          )
                                        }
                                      >
                                        Unplan
                                      </button>
                                    ) : (
                                      <button
                                        className="deleteButton"
                                        onClick={() =>
                                          deleteSavedPin(
                                            pin.id
                                          )
                                        }
                                        disabled={
                                          deletingId ===
                                          pin.id
                                        }
                                      >
                                        {deletingId ===
                                        pin.id
                                          ? 'Deleting...'
                                          : 'Delete'}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </article>
                            )
                          )}
                        </div>
                      </section>
                    )}
                  </div>
                )}
            </div>
          </>
        )}

        {/* ----------------------------------
            CREATE PIN
        ---------------------------------- */}

        {view ===
          'create' && (
          <>
            <header>
              <div>
                <h1>
                  ✨ Create new Pin
                </h1>

                <p>
                  AI generates engaging Pinterest Pins and SEO content.
                </p>
              </div>

              <button
                className="purpleButton"
                onClick={
                  generateContent
                }
                disabled={
                  loading
                }
              >
                {loading
                  ? 'Generating...'
                  : 'Generate →'}
              </button>
            </header>

            <div className="workspace">
              <section className="settings">
                <h3>
                  1. Pin Details
                </h3>

                <label>
                  Topic / Keyword
                </label>

                <input
                  value={
                    topic
                  }
                  onChange={(e) =>
                    setTopic(
                      e.target.value
                    )
                  }
                />

                <label>
                  Target Audience
                </label>

                <input
                  value={
                    audience
                  }
                  onChange={(e) =>
                    setAudience(
                      e.target.value
                    )
                  }
                />

                <label>
                  Tone of Voice
                </label>

                <select
                  value={
                    tone
                  }
                  onChange={(e) =>
                    setTone(
                      e.target.value
                    )
                  }
                >
                  <option>
                    Motivational
                  </option>

                  <option>
                    Friendly
                  </option>

                  <option>
                    Professional
                  </option>

                  <option>
                    Luxury
                  </option>

                  <option>
                    Educational
                  </option>
                </select>

                <label>
                  Language
                </label>

                <select
                  value={
                    language
                  }
                  onChange={(e) =>
                    setLanguage(
                      e.target.value
                    )
                  }
                >
                  <option>
                    English
                  </option>

                  <option>
                    Dutch
                  </option>

                  <option>
                    Spanish
                  </option>

                  <option>
                    French
                  </option>
                </select>

                <label>
                  Pin Style
                </label>

                <div className="styleButtons">
                  {[
                    'Minimalist',
                    'Luxury',
                    'Bold',
                    'Colorful',
                  ].map(
                    (item) => (
                      <button
                        key={
                          item
                        }
                        type="button"
                        className={
                          style ===
                          item
                            ? 'styleActive'
                            : ''
                        }
                        onClick={() =>
                          setStyle(
                            item
                          )
                        }
                      >
                        {
                          item
                        }
                      </button>
                    )
                  )}
                </div>

                {activeTemplate && (
                  <div className="brandAppliedBox">
                    <strong>
                      ▦ Template active
                    </strong>

                    <span>
                      {
                        activeTemplate.name
                      }
                    </span>
                  </div>
                )}

                {brandKit && (
                  <div className="brandAppliedBox">
                    <strong>
                      ◇ Brand Kit available
                    </strong>

                    <span>
                      {brandName}
                    </span>

                    <span
                      style={{
                        fontSize:
                          '11px',

                        color:
                          '#777',
                      }}
                    >
                      {primaryFont} + {secondaryFont}
                    </span>
                  </div>
                )}

                <button
                  className="generateButton"
                  onClick={
                    generateContent
                  }
                  disabled={
                    loading
                  }
                >
                  {loading
                    ? '✨ Generating 3 Variants...'
                    : '✨ Generate 3 Variants'}
                </button>

                {error && (
                  <p className="generatorError">
                    {error}
                  </p>
                )}
              </section>

              <section className="results">
                <div>
                  <h3>
                    2. Your Pin Variants
                  </h3>

                  <p className="sectionDescription">
                    Select a Pin to view and edit its SEO content.
                  </p>
                </div>

                <div className="pinGrid">
                  {variants.map(
                    (
                      variant,
                      index
                    ) => (
                      <div
                        key={
                          `${variant.imageUrl}-${index}`
                        }
                        className={`pin ${
                          selectedVariant ===
                          index
                            ? 'selectedPin'
                            : ''
                        }`}
                        onClick={() => {
                          setSelectedVariant(
                            index
                          )

                          setSaveMessage(
                            ''
                          )
                        }}
                        style={{
                          cursor:
                            'pointer',

                          backgroundImage: `
                            linear-gradient(
                              to bottom,
                              rgba(255,255,255,0.75),
                              rgba(0,0,0,0.18)
                            ),
                            url("${variant.imageUrl}")
                          `,

                          backgroundSize:
                            'cover',

                          backgroundPosition:
                            'center',

                          outline:
                            selectedVariant ===
                            index
                              ? `3px solid ${primaryColor}`
                              : 'none',

                          outlineOffset:
                            '3px',
                        }}
                      >
                        <div className="pinText">
                          <span
                            style={{
                              fontFamily:
                                secondaryFont,
                            }}
                          >
                            {index +
                              1}
                          </span>

                          <h2
                            style={{
                              fontFamily:
                                primaryFont,
                            }}
                          >
                            {
                              variant.overlayText
                            }
                          </h2>

                          <small
                            style={{
                              background:
                                secondaryColor,

                              fontFamily:
                                secondaryFont,
                            }}
                          >
                            {
                              variant.cta
                            }
                          </small>
                        </div>
                      </div>
                    )
                  )}
                </div>

                <div className="seoCard">
                  <h3>
                    3. SEO Content — Variant{' '}
                    {selectedVariant +
                      1}
                  </h3>

                  <label>
                    SEO Title
                  </label>

                  <input
                    value={
                      currentVariant.title
                    }
                    onChange={(e) =>
                      updateCurrentVariant(
                        'title',
                        e.target.value
                      )
                    }
                  />

                  <label>
                    Description
                  </label>

                  <textarea
                    value={
                      currentVariant.description
                    }
                    onChange={(e) =>
                      updateCurrentVariant(
                        'description',
                        e.target.value
                      )
                    }
                  />

                  <label>
                    Keywords
                  </label>

                  <div className="keywordList">
                    {currentVariant.keywords.map(
                      (
                        keyword,
                        index
                      ) => (
                        <span
                          key={`${keyword}-${index}`}
                        >
                          {
                            keyword
                          }
                        </span>
                      )
                    )}
                  </div>

                  <label>
                    Alt Text
                  </label>

                  <input
                    value={
                      currentVariant.altText
                    }
                    onChange={(e) =>
                      updateCurrentVariant(
                        'altText',
                        e.target.value
                      )
                    }
                  />

                  <label>
                    Call to Action
                  </label>

                  <input
                    value={
                      currentVariant.cta
                    }
                    onChange={(e) =>
                      updateCurrentVariant(
                        'cta',
                        e.target.value
                      )
                    }
                  />

                  <label>
                    Overlay Text
                  </label>

                  <input
                    value={
                      currentVariant.overlayText
                    }
                    onChange={(e) =>
                      updateCurrentVariant(
                        'overlayText',
                        e.target.value
                      )
                    }
                  />

                  <div className="campaignSaveBox">
                    <div>
                      <h4>
                        Save all variants as one campaign
                      </h4>
                      <p>
                        Group these Pins under one topic so you can manage them together later.
                      </p>
                    </div>

                    <label>
                      Campaign Name
                    </label>

                    <input
                      value={campaignName}
                      onChange={(e) =>
                        setCampaignName(
                          e.target.value
                        )
                      }
                      placeholder={
                        topic ||
                        'Campaign name'
                      }
                    />

                    <button
                      className="campaignSaveButton"
                      onClick={
                        saveAllVariantsAsCampaign
                      }
                      disabled={
                        savingCampaign ||
                        loading
                      }
                    >
                      {savingCampaign
                        ? 'Saving Campaign...'
                        : `▣ Save All ${variants.length} as Campaign`}
                    </button>
                  </div>

                  <div className="bottomButtons">
                    <button
                      onClick={
                        generateContent
                      }
                      disabled={
                        loading
                      }
                    >
                      {loading
                        ? 'Generating...'
                        : '↻ Generate New Variants'}
                    </button>

                    <button
                      onClick={
                        saveSelectedPin
                      }
                      disabled={
                        saving
                      }
                    >
                      {saving
                        ? 'Saving...'
                        : '💾 Save Pin'}
                    </button>

                    <button
                      className="purpleButton"
                      onClick={
                        downloadSelectedPin
                      }
                      disabled={
                        downloading
                      }
                    >
                      {downloading
                        ? 'Preparing PNG...'
                        : '↓ Download Selected Pin'}
                    </button>
                  </div>

                  {saveMessage && (
                    <p className="saveMessage">
                      {saveMessage}
                    </p>
                  )}
                </div>
              </section>
            </div>
          </>
        )}

        {schedulingPin && (
          <div
            className="scheduleModalBackdrop"
            onClick={() => {
              if (
                !scheduleSaving
              ) {
                setSchedulingPin(
                  null
                )
              }
            }}
          >
            <div
              className="scheduleModal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >
              <div className="scheduleModalHeader">
                <div>
                  <span>
                    📅 Content Calendar
                  </span>

                  <h2>
                    {schedulingPin.status ===
                    'scheduled'
                      ? 'Reschedule Pin'
                      : 'Schedule Pin'}
                  </h2>
                </div>

                <button
                  className="scheduleModalClose"
                  onClick={() =>
                    setSchedulingPin(
                      null
                    )
                  }
                  disabled={
                    scheduleSaving
                  }
                >
                  ×
                </button>
              </div>

              <div className="schedulePinPreview">
                <div
                  className="schedulePinImage"
                  style={{
                    backgroundImage:
                      schedulingPin.image_url
                        ? `url("${schedulingPin.image_url}")`
                        : undefined,
                  }}
                />

                <div>
                  <strong>
                    {
                      schedulingPin.title
                    }
                  </strong>

                  <span>
                    {
                      schedulingPin.style
                    }
                  </span>
                </div>
              </div>

              <label>
                Publish date & time
              </label>

              <input
                type="datetime-local"
                value={
                  scheduleDateTime
                }
                onChange={(e) =>
                  setScheduleDateTime(
                    e.target.value
                  )
                }
              />

              <p className="scheduleHelperText">
                This plans the Pin inside PinGenie. It does not publish to Pinterest yet.
              </p>

              <div className="scheduleModalActions">
                <button
                  onClick={() =>
                    setSchedulingPin(
                      null
                    )
                  }
                  disabled={
                    scheduleSaving
                  }
                >
                  Cancel
                </button>

                <button
                  className="purpleButton"
                  onClick={
                    savePinSchedule
                  }
                  disabled={
                    scheduleSaving ||
                    !scheduleDateTime
                  }
                >
                  {scheduleSaving
                    ? 'Saving...'
                    : '📅 Save Schedule'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App