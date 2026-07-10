import * as React from "react";
import { hasSupabaseConfig, supabase } from "./supabaseClient";

type IconName =
  | "briefcase"
  | "checklist"
  | "clipboard"
  | "eyeOff"
  | "home"
  | "lock"
  | "map"
  | "message"
  | "pause"
  | "phoneOff"
  | "shield"
  | "userCheck"
  | "users";

function Icon({ name, className }: { name: IconName; className?: string }) {
  const common = {
    "aria-hidden": true,
    className,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
    viewBox: "0 0 24 24"
  };

  const paths: Record<IconName, React.ReactNode> = {
    briefcase: <><path d="M9 7V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8V7" /><path d="M5 7h14v11.5A1.5 1.5 0 0 1 17.5 20h-11A1.5 1.5 0 0 1 5 18.5V7Z" /><path d="M5 12h14" /></>,
    checklist: <><path d="M8 6h11" /><path d="M8 12h11" /><path d="M8 18h11" /><path d="m3.5 6 1 1 2-2" /><path d="m3.5 12 1 1 2-2" /><path d="m3.5 18 1 1 2-2" /></>,
    clipboard: <><path d="M9 4h6l1 2h2v14H6V6h2l1-2Z" /><path d="M9 10h6" /><path d="M9 14h6" /></>,
    eyeOff: <><path d="M3 3l18 18" /><path d="M10.7 10.7A2 2 0 0 0 13.3 13.3" /><path d="M8.8 5.3A9.9 9.9 0 0 1 12 4.8c4.7 0 8 4.2 9 6.2a12.4 12.4 0 0 1-2.2 3.1" /><path d="M6.6 6.8A12.1 12.1 0 0 0 3 11c1 2 4.3 6.2 9 6.2 1.2 0 2.3-.3 3.3-.8" /></>,
    home: <><path d="M4 10.5 12 4l8 6.5" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-6h4v6" /></>,
    lock: <><path d="M7 10V8a5 5 0 0 1 10 0v2" /><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M12 14v2" /></>,
    map: <><path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Z" /><path d="M9 3v15" /><path d="M15 6v15" /></>,
    message: <><path d="M5 5h14v10H8l-3 3V5Z" /><path d="M8 9h8" /><path d="M8 12h5" /></>,
    pause: <><circle cx="12" cy="12" r="8.5" /><path d="M10 9v6" /><path d="M14 9v6" /></>,
    phoneOff: <><path d="M3 3l18 18" /><path d="M8.6 5.5 7.2 4.1A2 2 0 0 0 4 5.7c.4 8 6.8 14.3 14.6 14.3a2 2 0 0 0 1.7-3.2l-1.4-1.5" /><path d="M14 5.4a6 6 0 0 1 4.6 4.6" /></>,
    shield: <><path d="M12 3 5 6v5c0 4.4 2.8 8 7 10 4.2-2 7-5.6 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-5" /></>,
    userCheck: <><circle cx="9" cy="8" r="3.5" /><path d="M3.5 20a5.5 5.5 0 0 1 11 0" /><path d="m16 12 2 2 4-5" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><path d="M16 6.2a3 3 0 0 1 0 5.6" /><path d="M18 15a4.8 4.8 0 0 1 2.5 4" /></>
  };

  return <svg {...common}>{paths[name]}</svg>;
}

const ownerSteps = [
  {
    icon: "clipboard" as const,
    step: "1",
    title: "Create a quiet brief",
    text: "Share the suburb, property type, size, condition, and the price range you would consider."
  },
  {
    icon: "message" as const,
    step: "2",
    title: "Review real proposals",
    text: "Agents pitch their local plan, likely buyer strategy, and why they are a good fit."
  },
  {
    icon: "lock" as const,
    step: "3",
    title: "Speak only when ready",
    text: "Your details stay private until you choose an agent and approve the contact unlock."
  },
  {
    icon: "pause" as const,
    step: "4",
    title: "Keep the pressure off",
    text: "Pause the listing, decline proposals, or continue the conversation on your own terms."
  }
];

const privacyPoints = [
  {
    icon: "map" as const,
    title: "Suburb-level only",
    text: "Agents see the area, not the street address."
  },
  {
    icon: "eyeOff" as const,
    title: "Identity hidden",
    text: "Your name, phone, and email stay private until approval."
  },
  {
    icon: "phoneOff" as const,
    title: "No bypassing",
    text: "Chat blocks direct contact details before unlock."
  },
  {
    icon: "pause" as const,
    title: "Owner control",
    text: "Pause the listing if you are still deciding."
  }
];

const propertyFaqs = [
  {
    question: "Do agents see my exact address?",
    answer:
      "No. Agents only see suburb-level information before you approve contact sharing. The exact address stays hidden until you choose to unlock it."
  },
  {
    question: "What property details do I need to list?",
    answer:
      "Start with the basics: suburb, property type, size, bedrooms, bathrooms, parking, and the price range you may consider selling for."
  },
  {
    question: "Can agents send me their phone number or email?",
    answer:
      "Before an unlock is approved, the app is designed to block phone numbers, email addresses, and direct-contact bypass attempts in chat."
  },
  {
    question: "Do I have to choose one of the agents?",
    answer:
      "No. You can compare pitches without committing. If none of the agents feel right, you can pause or delete your listing."
  },
  {
    question: "How do agents compete for my listing?",
    answer:
      "Agents send a short pitch explaining their local experience, buyer access, pricing strategy, and why they are the right fit for your property."
  },
  {
    question: "When are my contact details shared?",
    answer:
      "Only after you approve an agent's unlock request. Until then, your name, phone number, email, and exact address remain private."
  }
];

const ownerListings = [
  {
    suburb: "Claremont",
    type: "Family home",
    size: "4 bed, 3 bath",
    range: "R3.4m - R3.8m",
    status: "Active",
    proposals: "2 proposals received",
    listedAgo: "Listed 27 minutes ago"
  },
  {
    suburb: "Waterkloof",
    type: "Townhouse",
    size: "3 bed, 2 bath",
    range: "R2.7m - R3.0m",
    status: "Paused",
    proposals: "1 proposal received",
    listedAgo: "Listed 2 days ago"
  }
];

const ownerProposals = [
  {
    agent: "Lerato Mokoena",
    agency: "Northstar Realty",
    fit: "Buyer-match specialist",
    pitch:
      "I have two qualified buyers looking in Claremont this week and can share a pricing plan before you reveal any details.",
    status: "New proposal"
  },
  {
    agent: "Daniel Jacobs",
    agency: "Table Mountain Estates",
    fit: "Local area specialist",
    pitch:
      "I specialise in school-belt family homes and can give you a no-pressure market read based on recent buyer feedback.",
    status: "Under review"
  },
  {
    agent: "Aisha Patel",
    agency: "Prime Route Properties",
    fit: "Launch strategy",
    pitch:
      "I can outline a private launch strategy, recommended price position, and likely buyer objections inside the app.",
    status: "Shortlisted"
  }
];

type OwnerTab = "create" | "listings" | "proposals";
type SignupRole = "owner";
type AuthMode = "signup" | "login";
type AppView = "home" | "owner" | "owner-signup" | "owner-login";

function OwnerWorkspace({ startOnboarding = false }: { startOnboarding?: boolean }) {
  const [activeTab, setActiveTab] = React.useState<OwnerTab | "onboarding">(startOnboarding ? "onboarding" : "create");
  const [listingSaved, setListingSaved] = React.useState(false);

  return (
    <section id="owner-dashboard" className="owner-workspace">
      <div className="owner-shell">
        <div className="owner-header">
          <div>
            <p className="eyebrow">Property owner workspace</p>
            <h2>{activeTab === "onboarding" ? "Set up your owner profile" : "Create your first anonymous listing"}</h2>
            <p>
              {activeTab === "onboarding"
                ? "Tell us how you want to explore selling before you create your first private listing."
                : "A simple workspace for listing privately, comparing agent proposals, and deciding who gets your contact details when you are ready."}
            </p>
          </div>
          <div className="owner-summary">
            <span className="summary-label">Owner onboarding</span>
            <strong>3 steps</strong>
            <span>Private by default</span>
          </div>
        </div>

        <div className="onboarding-strip" aria-label="Owner onboarding steps">
          <div>
            <span className="step-icon"><Icon name="home" /></span>
            <strong>Property basics</strong>
            <span>Suburb, type, size, and price range.</span>
          </div>
          <div>
            <span className="step-icon"><Icon name="shield" /></span>
            <strong>Private by default</strong>
            <span>Name, contact details, and exact address stay hidden.</span>
          </div>
          <div>
            <span className="step-icon"><Icon name="users" /></span>
            <strong>Compare agents</strong>
            <span>Choose which proposals deserve a response.</span>
          </div>
        </div>

        <div className="owner-tabs" role="tablist" aria-label="Owner dashboard tabs">
          {activeTab === "onboarding" && (
            <button className="active" type="button">
              Onboarding
            </button>
          )}
          <button className={activeTab === "create" ? "active" : ""} onClick={() => setActiveTab("create")} type="button">
            Create listing
          </button>
          <button className={activeTab === "listings" ? "active" : ""} onClick={() => setActiveTab("listings")} type="button">
            My listings
          </button>
          <button className={activeTab === "proposals" ? "active" : ""} onClick={() => setActiveTab("proposals")} type="button">
            Agent proposals
          </button>
        </div>

        {activeTab === "onboarding" && (
          <div className="owner-panel">
            <div className="panel-copy">
              <p className="eyebrow">First-time setup</p>
              <h3>Owner details stay private until you approve sharing</h3>
              <p>
                This information helps the platform guide your listing workflow. Agents still only see suburb-level
                property details before an unlock is approved.
              </p>
              <div className="privacy-checklist">
                <span><Icon name="shield" /> Owner identity protected</span>
                <span><Icon name="map" /> Exact address withheld</span>
                <span><Icon name="userCheck" /> You choose who can contact you</span>
              </div>
            </div>
            <form
              className="owner-form"
              onSubmit={(event) => {
                event.preventDefault();
                setActiveTab("create");
              }}
            >
              <label>
                Display name
                <input placeholder="Sarah M." />
              </label>
              <label>
                Preferred contact method
                <select defaultValue="In-app first">
                  <option>In-app first</option>
                  <option>Email after approval</option>
                  <option>Phone after approval</option>
                </select>
              </label>
              <label>
                Selling timeline
                <select defaultValue="Quietly exploring">
                  <option>Quietly exploring</option>
                  <option>Next 3 months</option>
                  <option>This year</option>
                </select>
              </label>
              <label>
                Preferred suburb
                <input placeholder="Claremont" />
              </label>
              <div className="privacy-reminder full">
                Your name, phone, email, exact address, and street position stay hidden from agents until you approve an unlock.
              </div>
              <button className="button" type="submit">Continue to create listing</button>
            </form>
          </div>
        )}

        {activeTab === "create" && (
          <div className="owner-panel">
            <div className="panel-copy">
              <p className="eyebrow">Create listing</p>
              <h3>Tell agents just enough to pitch well</h3>
              <p>
                Owners only need to provide broad property details at this stage. Exact address and contact details are
                kept out of the agent feed.
              </p>
              <div className="privacy-checklist">
                <span><Icon name="eyeOff" /> Exact address hidden</span>
                <span><Icon name="phoneOff" /> Phone and email hidden</span>
                <span><Icon name="message" /> Proposals stay in-app</span>
              </div>
            </div>
            <form
              className="owner-form"
              onSubmit={(event) => {
                event.preventDefault();
                setListingSaved(true);
              }}
            >
              <label>
                Suburb
                <input placeholder="Claremont" />
              </label>
              <label>
                Property type
                <select defaultValue="Family home">
                  <option>Family home</option>
                  <option>Townhouse</option>
                  <option>Apartment</option>
                  <option>Vacant land</option>
                </select>
              </label>
              <label>
                Size
                <input placeholder="4 bed, 3 bath" />
              </label>
              <label>
                Parking
                <input placeholder="2 garages" />
              </label>
              <label className="full">
                Selling range
                <input placeholder="R3.4m - R3.8m" />
              </label>
              <label className="full">
                Short note for agents
                <textarea placeholder="We are quietly exploring selling and would like to compare serious agent proposals before sharing contact details." />
              </label>
              <div className="privacy-reminder full">
                Hidden from agents: owner name, phone, email, exact address, and street position.
              </div>
              <button className="button" type="submit">Save anonymous listing</button>
              {listingSaved && <p className="save-message">Demo listing saved. Agent proposals would appear in the proposals tab.</p>}
            </form>
          </div>
        )}

        {activeTab === "listings" && (
          <div className="listing-stack">
            {ownerListings.map((listing) => (
              <article className="owner-listing-card" key={`${listing.suburb}-${listing.type}`}>
                <div>
                  <span className="status-badge">{listing.status}</span>
                  <h3>{listing.type} in {listing.suburb}</h3>
                  <p>{listing.size} · {listing.range} · {listing.listedAgo}</p>
                </div>
                <div>
                  <strong>{listing.proposals}</strong>
                  <p>Agents see suburb-level information only.</p>
                </div>
                <div className="listing-actions">
                  <button type="button">Preview</button>
                  <button type="button">Pause</button>
                </div>
              </article>
            ))}
          </div>
        )}

        {activeTab === "proposals" && (
          <div className="proposal-stack">
            {ownerProposals.map((proposal) => (
              <article className="proposal-card" key={proposal.agent}>
                <div className="proposal-head">
                  <div>
                    <span className="status-badge">{proposal.status}</span>
                    <h3>{proposal.agent}</h3>
                    <p>{proposal.agency} · {proposal.fit}</p>
                  </div>
                  <button type="button">Shortlist</button>
                </div>
                <p>{proposal.pitch}</p>
                <div className="proposal-actions">
                  <button className="button" type="button">Open safe chat</button>
                  <button type="button">Decline</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function SignupScreen({
  mode,
  onHome,
  onSwitchMode,
  onComplete
}: {
  mode: AuthMode;
  onHome: () => void;
  onSwitchMode: () => void;
  onComplete: () => void;
}) {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [authStatus, setAuthStatus] = React.useState<string | null>(null);
  const [authBusy, setAuthBusy] = React.useState(false);
  const supabaseReady = hasSupabaseConfig() && supabase;
  const isSignup = mode === "signup";
  const heading = isSignup ? "Create your owner account" : "Owner login";
  const supportingCopy = isSignup
    ? "List privately, compare agent proposals, and share your details only when you choose."
    : "Sign in with your email to continue to your dashboard.";

  return (
    <main className="auth-page">
      <button className="auth-brand" type="button" onClick={onHome}>
        <span className="brand-mark">P</span>
        <span>Private Pitch</span>
      </button>
      <section className="auth-card">
        <span className="auth-icon">
          <Icon name="home" />
        </span>
        <p className="eyebrow">Property owner</p>
        <h1>{heading}</h1>
        <p>{supportingCopy}</p>
              <form
                className="auth-form"
                onSubmit={async (event) => {
                  event.preventDefault();
                  setAuthBusy(true);
                  setAuthStatus(null);

                  if (supabase) {
                    const { error } = isSignup
                      ? await supabase.auth.signUp({
                          email,
                          password,
                          options: {
                            data: {
                              display_name: name || "Property owner",
                              role: "owner",
                              onboarding_complete: false
                            }
                          }
                        })
                      : await supabase.auth.signInWithPassword({
                          email,
                          password
                        });

                    if (error && !isSignup) {
                      const { error: signUpFallbackError } = await supabase.auth.signUp({
                        email,
                        password,
                        options: {
                          data: {
                            display_name: name || "Property owner",
                            role: "owner",
                            onboarding_complete: false
                          }
                        }
                      });

                      if (signUpFallbackError) {
                        setAuthStatus(`Supabase could not sign in yet: ${error.message}. Continuing in prototype mode.`);
                      }
                    } else if (error) {
                      setAuthStatus(`Supabase could not create this account yet: ${error.message}. Continuing in prototype mode.`);
                    } else {
                      setAuthStatus(isSignup ? "Account created. Opening your dashboard setup." : "Signed in. Opening your dashboard.");
                    }
                  } else {
                    setAuthStatus("Demo session created locally.");
                  }

                  setAuthBusy(false);
                  onComplete();
                }}
              >
                {isSignup && (
                  <label>
                    Full name
                    <input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Sarah M."
                    />
                  </label>
                )}
                <label>
                  Email
                  <input
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="owner@example.com"
                    type="email"
                  />
                </label>
                <label>
                  Password
                  <input
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="PrivatePitch123!"
                    type="password"
                  />
                </label>
                {isSignup && (
                  <>
                    <label>
                      Preferred suburb
                      <input placeholder="Claremont" />
                    </label>
                    <label>
                      Selling timeline
                      <select defaultValue="Quietly exploring">
                        <option>Quietly exploring</option>
                        <option>Next 3 months</option>
                        <option>This year</option>
                      </select>
                    </label>
                  </>
                )}
                <div className="privacy-reminder full">
                  {supabaseReady
                    ? "Supabase Auth is connected for this prototype."
                    : "Prototype mode: this creates a local demo session until Supabase config is active."}
                </div>
                {authStatus && <p className="save-message">{authStatus}</p>}
                <button className="button" type="submit" disabled={authBusy}>
                  {authBusy ? "Please wait..." : isSignup ? "Create account" : "Sign in"}
                </button>
                <div className="auth-switch full">
                  <span>{isSignup ? "Already have an account?" : "Don't have an account?"}</span>
                  <button type="button" onClick={onSwitchMode}>
                    {isSignup ? "Sign in" : "Sign up"}
                  </button>
                </div>
                <button className="ghost-button full" type="button" onClick={onHome}>Back to website</button>
              </form>
      </section>
    </main>
  );
}

function HomePage({
  onOwnerLogin,
  onOwnerSignup
}: {
  onOwnerLogin: () => void;
  onOwnerSignup: () => void;
}) {
  return (
    <div className="app-root">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top">
            <span className="brand-mark">P</span>
            <span>Private Pitch</span>
          </a>
          <nav aria-label="Main navigation">
            <a href="#about">About</a>
            <a href="#how">How it works</a>
            <a href="#privacy">Privacy</a>
            <a href="#signup">Sign up</a>
          </nav>
          <div className="header-actions">
            <button className="ghost-button" type="button" onClick={onOwnerLogin}>Owner login</button>
            <button className="button" type="button" onClick={onOwnerSignup}>Create listing</button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-grid">
            <div>
              <p className="eyebrow">For owners exploring a sale</p>
              <h1>Choose an agent before giving away your details</h1>
              <p className="lead">
                Put a private property brief in front of registered estate agents. They pitch for the opportunity, and
                you decide who is worth speaking to.
              </p>
              <div className="button-row">
                <button className="button" type="button" onClick={onOwnerSignup}>Create a private listing</button>
                <a className="ghost-button" href="#how">How it works</a>
              </div>
              <div className="hero-note">
                <div><strong>No exact address</strong><span>Agents see the area and property basics only.</span></div>
                <div><strong>No public profile</strong><span>Your name and contact details stay hidden.</span></div>
                <div><strong>No obligation</strong><span>Shortlist, decline, pause, or continue quietly.</span></div>
              </div>
            </div>

            <div className="market-preview" aria-label="Anonymous property listing preview">
              <div className="preview-photo" role="img" aria-label="Modern residential property exterior" />
              <div className="preview-card listing-preview-card">
                <div className="preview-card-head">
                  <span>Anonymous owner brief</span>
                  <strong>Live</strong>
                </div>
                <h3>Family home in Claremont</h3>
                <div className="preview-data">
                  <span>4 bed</span>
                  <span>3 bath</span>
                  <span>+- 310 m2</span>
                </div>
                <div className="address-mask">Exact address hidden</div>
              </div>
              <div className="preview-card proposal-preview-card">
                <div className="preview-card-head">
                  <span>New proposal</span>
                  <strong>2 min read</strong>
                </div>
                <p>
                  I have recent buyer demand in the school belt and would suggest a private first round before open
                  marketing.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="about">
          <div className="wrap about-layout">
            <div className="section-intro about-copy">
              <p className="eyebrow">The problem</p>
              <h2>Selling should not start with strangers calling you</h2>
              <p>
                The moment your details are public, you lose control of the process. This platform changes the order:
                agents first show how they would help, then you choose who can contact you.
              </p>
              <div className="owner-proof">
                <div>
                  <Icon name="home" />
                  <span>Built around the property owner, not the agent database.</span>
                </div>
                <div>
                  <Icon name="shield" />
                  <span>Designed to keep sensitive details out of the first conversation.</span>
                </div>
              </div>
            </div>
            <article className="listing-example" aria-label="Anonymous listing example">
              <div className="section-title-row">
                <Icon name="map" />
                <h3>What the agent sees</h3>
              </div>
              <div className="listing-row"><span>Suburb</span><strong>Claremont</strong></div>
              <div className="listing-row"><span>Property</span><strong>Family home</strong></div>
              <div className="listing-row"><span>Size</span><strong>4 bed, 3 bath</strong></div>
              <div className="listing-row"><span>Seller range</span><strong>R3.4m - R3.8m</strong></div>
              <div className="hidden-list">
                <p>Hidden until owner approval</p>
                <span>Name, phone, email, exact address, street position</span>
              </div>
            </article>
          </div>
        </section>

        <section id="how" className="white-band">
          <div className="wrap">
            <div className="section-intro">
              <p className="eyebrow">How it works</p>
              <h2>Like a hiring platform, but for selling property</h2>
              <p>
                Owners are the people with the opportunity. Agents are the professionals applying for it. The best
                pitch earns the conversation.
              </p>
            </div>
            <div className="process-list">
              {ownerSteps.map((item) => (
                <article className="process-row" key={item.step}>
                  <span className="step">
                    <Icon name={item.icon} />
                  </span>
                  <div>
                    <span className="step-label">Step {item.step}</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="privacy">
          <div className="wrap split">
            <div>
              <p className="eyebrow">Privacy</p>
              <h2>Built so owners are not chased before they are ready</h2>
              <p>
                Owners should be able to explore the market without triggering a wave of calls. Contact sharing only
                happens after an owner decides an agent is worth speaking to.
              </p>
            </div>
            <div className="privacy-grid">
              {privacyPoints.map((point) => (
                <article className="privacy-item" key={point.title}>
                  <Icon name={point.icon} />
                  <div>
                    <h3>{point.title}</h3>
                    <p>{point.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="signup" className="signup-section">
          <div className="wrap">
            <div className="section-intro">
              <p className="eyebrow gold-text">Start here</p>
              <h2>Create your private owner account</h2>
              <p>Complete a short onboarding flow, then create your first anonymous property listing.</p>
            </div>
            <div className="signup-grid owner-only">
              <article className="signup-card">
                <div className="signup-heading">
                  <Icon name="home" />
                  <h3>Property owner</h3>
                </div>
                <p>Create an anonymous listing and invite agents to pitch for your business.</p>
                <ul>
                  <li>List suburb, size, property type, and price range</li>
                  <li>Keep contact details and exact address hidden</li>
                  <li>Choose which agents can contact you</li>
                </ul>
                <button className="button gold" type="button" onClick={onOwnerSignup}>Sign up as property owner</button>
              </article>
            </div>
          </div>
        </section>

        <section id="login">
          <div className="wrap">
            <div className="cta">
              <div>
                <p className="eyebrow">Owner first</p>
                <h2>Build your first private listing</h2>
                <p>Start with the information an agent needs to give a useful proposal, not the information they need to phone you.</p>
              </div>
              <button className="button" type="button" onClick={onOwnerSignup}>Start owner sign up</button>
            </div>
          </div>
        </section>

        <section id="faq">
          <div className="wrap">
            <div className="section-intro">
              <p className="eyebrow">Property FAQ</p>
              <h2>Questions owners usually ask first</h2>
              <p>
                Clear answers about privacy, agent pitches, and what information is shared before you choose an agent.
              </p>
            </div>
            <div className="faq-list">
              {propertyFaqs.map((item, index) => (
                <details className="faq-item" key={item.question} open={index === 0}>
                  <summary>
                    <span>{item.question}</span>
                    <span className="faq-icon" aria-hidden="true">+</span>
                  </summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-inner">
          <div className="footer-brand-block">
            <a className="brand" href="#top">
              <span className="brand-mark">P</span>
              <span>Private Pitch</span>
            </a>
            <p>Private property listing for owners who want to compare agent proposals before sharing contact details.</p>
          </div>
          <div className="footer-links">
            <div>
              <h4>Platform</h4>
              <a href="#about">About</a>
              <a href="#how">How it works</a>
              <a href="#privacy">Privacy</a>
            </div>
            <div>
              <h4>Owners</h4>
              <a href="#signup">Create account</a>
              <a href="#login">Owner login</a>
              <a href="#top">Private listing</a>
            </div>
            <div>
              <h4>Privacy</h4>
              <a href="#privacy">Hidden details</a>
              <a href="#how">Owner approval</a>
              <a href="#faq">FAQ</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Private Pitch. All rights reserved.</span>
          <span>Built for private property owner introductions.</span>
        </div>
      </footer>
    </div>
  );
}

function DashboardHeader({
  onHome,
  onOwner
}: {
  onHome: () => void;
  onOwner: () => void;
}) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="brand brand-button" type="button" onClick={onHome}>
          <span className="brand-mark">P</span>
          <span>Private Pitch</span>
        </button>
        <nav aria-label="App navigation">
          <button className="active-nav" type="button" onClick={onOwner}>
            Owner dashboard
          </button>
        </nav>
        <div className="header-actions">
          <button className="ghost-button" type="button" onClick={onHome}>Back to website</button>
        </div>
      </div>
    </header>
  );
}

function OwnerDashboardScreen({
  onHome,
  startOnboarding = false
}: {
  onHome: () => void;
  startOnboarding?: boolean;
}) {
  return (
    <div className="dashboard-page">
      <DashboardHeader onHome={onHome} onOwner={() => undefined} />
      <main className="dashboard-main">
        <OwnerWorkspace startOnboarding={startOnboarding} />
      </main>
    </div>
  );
}

export function App() {
  const [view, setView] = React.useState<AppView>("home");
  const [firstRunRole, setFirstRunRole] = React.useState<SignupRole | null>(null);

  if (view === "owner") {
    return (
      <OwnerDashboardScreen
        startOnboarding={firstRunRole === "owner"}
        onHome={() => setView("home")}
      />
    );
  }

  if (view === "owner-signup") {
    return (
      <SignupScreen
        mode="signup"
        onHome={() => setView("home")}
        onSwitchMode={() => setView("owner-login")}
        onComplete={() => {
          setFirstRunRole("owner");
          setView("owner");
        }}
      />
    );
  }

  if (view === "owner-login") {
    return (
      <SignupScreen
        mode="login"
        onHome={() => setView("home")}
        onSwitchMode={() => setView("owner-signup")}
        onComplete={() => {
          setFirstRunRole(null);
          setView("owner");
        }}
      />
    );
  }

  return (
    <HomePage
      onOwnerLogin={() => setView("owner-login")}
      onOwnerSignup={() => setView("owner-signup")}
    />
  );
}
