import { Link } from 'react-router-dom'
import { Heart, BookOpen, TrendingUp, Target, Shield, Sparkles } from 'lucide-react'

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Diario Emocional',
    desc: 'Registra cómo te sientes cada día con emojis, notas y etiquetas contextuales.',
  },
  {
    icon: TrendingUp,
    title: 'Visualiza Tendencias',
    desc: 'Descubre patrones en tus emociones con gráficas intuitivas y estadísticas.',
  },
  {
    icon: Target,
    title: 'Hábitos de Bienestar',
    desc: 'Crea y sigue hábitos saludables que mejoren tu bienestar emocional.',
  },
  {
    icon: Shield,
    title: 'Privacidad Total',
    desc: 'Tus datos se guardan solo en tu dispositivo. Nadie más puede verlos.',
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar simple */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 font-bold text-xl text-primary">
          <Heart className="w-7 h-7 fill-primary text-primary" />
          EmotiLog
        </div>
        <Link
          to="/login"
          className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
        >
          Iniciar sesión
        </Link>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
          <Sparkles className="w-4 h-4" />
          Para estudiantes universitarios
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-texto leading-tight max-w-3xl">
          Tu bienestar emocional,{' '}
          <span className="text-primary">un registro a la vez</span> ✨
        </h1>
        <p className="mt-6 text-lg text-texto/60 max-w-2xl">
          EmotiLog es tu diario emocional digital. Registra cómo te sientes cada día,
          descubre patrones y construye hábitos que te ayuden a estar mejor.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4">
          <Link
            to="/register"
            className="px-8 py-3.5 bg-primary text-white rounded-2xl font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
          >
            Comenzar gratis 🚀
          </Link>
          <Link
            to="/login"
            className="px-8 py-3.5 bg-card text-texto rounded-2xl font-semibold hover:bg-gray-50 transition-colors shadow-sm border border-gray-100"
          >
            Ya tengo cuenta
          </Link>
        </div>

        {/* Emotion preview */}
        <div className="mt-16 flex gap-4 text-5xl">
          {['😊', '😌', '💪', '😰', '😢', '😤', '😠', '😕'].map((emoji, i) => (
            <span
              key={i}
              className="animate-bounce"
              style={{ animationDelay: `${i * 0.1}s`, animationDuration: '2s' }}
            >
              {emoji}
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <h2 className="text-2xl sm:text-3xl font-bold text-texto text-center mb-12">
          Todo lo que necesitas para tu bienestar 💜
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <div key={i} className="bg-card rounded-2xl shadow-sm p-6 border border-gray-50 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-texto mb-2">{title}</h3>
              <p className="text-sm text-texto/60">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-sm text-texto/40">
        <p>EmotiLog © {new Date().getFullYear()} — Proyecto académico universitario</p>
      </footer>
    </div>
  )
}
