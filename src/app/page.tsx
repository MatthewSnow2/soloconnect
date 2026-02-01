import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-warmgray-50 to-warmgray-100">
      {/* Hero */}
      <div className="max-w-md mx-auto px-6 pt-16 pb-8">
        <h1 className="text-3xl font-bold text-warmgray-900 leading-tight">
          Relationship growth that works—
          <span className="text-primary-600"> even when your partner is skeptical.</span>
        </h1>
        
        <p className="mt-4 text-warmgray-600 text-lg">
          No pressure. No cringe. Just small steps that actually help.
        </p>

        <div className="mt-8 space-y-3">
          <Link
            href="/auth/signup"
            className="block w-full py-3 px-4 bg-primary-600 text-white text-center font-medium rounded-xl hover:bg-primary-700 shadow-sm"
          >
            Get Started Free
          </Link>
          
          <Link
            href="/auth/login"
            className="block w-full py-3 px-4 bg-white text-warmgray-700 text-center font-medium rounded-xl border border-warmgray-200 hover:bg-warmgray-50"
          >
            Sign In
          </Link>
        </div>
      </div>

      {/* Value Props */}
      <div className="max-w-md mx-auto px-6 py-8">
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-warmgray-100">
            <div className="text-2xl mb-2">🙋‍♀️</div>
            <h3 className="font-semibold text-warmgray-900">Works when you're the only one trying</h3>
            <p className="text-warmgray-600 text-sm mt-1">
              Solo reflection, conversation prep, and insights—no partner app required.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-warmgray-100">
            <div className="text-2xl mb-2">💬</div>
            <h3 className="font-semibold text-warmgray-900">Scripts for hard conversations</h3>
            <p className="text-warmgray-600 text-sm mt-1">
              Know what to say about money, intimacy, family—without making it worse.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-warmgray-100">
            <div className="text-2xl mb-2">🔗</div>
            <h3 className="font-semibold text-warmgray-900">Partner-Lite: Zero friction</h3>
            <p className="text-warmgray-600 text-sm mt-1">
              Share a link—they respond in one tap. No app download, no account needed.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-warmgray-100">
            <div className="text-2xl mb-2">🔒</div>
            <h3 className="font-semibold text-warmgray-900">Your stuff stays private</h3>
            <p className="text-warmgray-600 text-sm mt-1">
              We don't sell data. Delete anytime. Your relationship, your business.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-md mx-auto px-6 py-8 text-center text-warmgray-500 text-sm">
        <p>Not therapy. Not homework. Just a better way to connect.</p>
      </footer>
    </main>
  )
}
