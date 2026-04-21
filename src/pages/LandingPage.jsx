import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  Shield, 
  CreditCard, 
  Users, 
  BarChart3, 
  Bell, 
  Smartphone, 
  Lock,
  CheckCircle,
  ChevronRight,
  TrendingUp,
  Wallet,
  FileText,
  Star,
  Phone,
  Mail,
  MapPin,
  Menu,
  X,
  Zap,
  Crown,
  Sparkles,
  Infinity,
  Check
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState({});
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible((prev) => ({ ...prev, [entry.target.id]: true }));
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.animate-on-scroll').forEach((el) => {
      observer.observe(el);
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, []);

  const features = [
    {
      icon: <Shield className={isMobile ? "h-5 w-5" : "h-6 w-6"} />,
      title: 'Secure Transactions',
      description: isMobile ? 'Bank-grade security with encrypted payments' : 'Bank-grade security with encrypted payments and secure authentication',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: <CreditCard className={isMobile ? "h-5 w-5" : "h-6 w-6"} />,
      title: 'Easy Payments',
      description: isMobile ? 'Pay dues with just a few clicks' : 'Make dues and contribution payments with just a few clicks',
      color: 'from-green-500 to-green-600'
    },
    {
      icon: <Users className={isMobile ? "h-5 w-5" : "h-6 w-6"} />,
      title: 'Member Management',
      description: isMobile ? 'Manage profiles and permissions' : 'Easily manage member profiles, roles, and permissions',
      color: 'from-purple-500 to-purple-600'
    },
    {
      icon: <BarChart3 className={isMobile ? "h-5 w-5" : "h-6 w-6"} />,
      title: 'Financial Reports',
      description: isMobile ? 'Track transparency with reports' : 'Generate detailed reports and track financial transparency',
      color: 'from-orange-500 to-orange-600'
    },
    {
      icon: <Bell className={isMobile ? "h-5 w-5" : "h-6 w-6"} />,
      title: 'Real-time Alerts',
      description: isMobile ? 'Instant payment notifications' : 'Get instant notifications for payments and updates',
      color: 'from-red-500 to-red-600'
    },
    {
      icon: <Smartphone className={isMobile ? "h-5 w-5" : "h-6 w-6"} />,
      title: 'Mobile Friendly',
      description: isMobile ? 'Access anywhere, anytime' : 'Access from anywhere on any device with responsive design',
      color: 'from-teal-500 to-teal-600'
    }
  ];

  const stats = [
    { value: '500+', label: isMobile ? 'Members' : 'Active Members', icon: <Users className={isMobile ? "h-4 w-4" : "h-5 w-5"} /> },
    { value: '₦10M+', label: isMobile ? 'Processed' : 'Transactions Processed', icon: <Wallet className={isMobile ? "h-4 w-4" : "h-5 w-5"} /> },
    { value: '99.9%', label: 'Uptime', icon: <CheckCircle className={isMobile ? "h-4 w-4" : "h-5 w-5"} /> },
    { value: '24/7', label: 'Support', icon: <Phone className={isMobile ? "h-4 w-4" : "h-5 w-5"} /> }
  ];

  const pricingPlans = [
    {
      name: 'Starter',
      price: 'FREE',
      originalPrice: null,
      period: '',
      memberSlots: 30,
      features: [
        '24/7 service & support',
        'Startup fee: Free',
        'Updates until version 5.0',
        '2 years backup guarantee'
      ],
      buttonText: 'Get started for free',
      popular: false,
      recommended: false,
      gradient: 'from-gray-800 to-gray-900',
      borderColor: 'border-gray-700',
      textColor: 'text-gray-300',
      buttonGradient: 'from-gray-700 to-gray-800'
    },
    {
      name: 'Growth',
      price: '₦30,000',
      originalPrice: null,
      period: 'one-time + ₦12,000/year',
      memberSlots: 120,
      features: [
        '24/7 service & support',
        'Updates until version 7.0',
        '2 years backup guarantee'
      ],
      buttonText: 'Choose Growth',
      popular: true,
      recommended: false,
      gradient: 'from-blue-900 to-indigo-900',
      borderColor: 'border-blue-500',
      textColor: 'text-blue-300',
      buttonGradient: 'from-blue-600 to-indigo-600'
    },
    {
      name: 'Business',
      price: '₦40,000',
      originalPrice: null,
      period: 'one-time + ₦20,000/year',
      memberSlots: 300,
      features: [
        '24/7 premium service',
        'Custom domain name',
        'Professional landing page',
        'Online Payment',
        '3 years backup guarantee',
        'Built-in online payment'
      ],
      buttonText: 'Go Business',
      popular: false,
      recommended: true,
      gradient: 'from-cyan-600 to-blue-600',
      borderColor: 'border-cyan-400',
      textColor: 'text-cyan-300',
      buttonGradient: 'from-cyan-500 to-blue-500',
      isHighlighted: true
    },
    {
      name: 'Custom',
      price: 'Custom',
      originalPrice: null,
      period: 'Quote',
      memberSlots: 'Unlimited',
      features: [
        'Everything in Business plan',
        '24/7 dedicated support',
        'Unlimited updates forever',
        '5+ years backup guarantee',
        'Custom features & integrations',
        'Priority support'
      ],
      buttonText: 'Get Custom Quote',
      popular: false,
      recommended: false,
      gradient: 'from-purple-900 to-pink-900',
      borderColor: 'border-purple-500',
      textColor: 'text-purple-300',
      buttonGradient: 'from-purple-600 to-pink-600'
    }
  ];

  const testimonials = [
    {
      name: 'John Okonkwo',
      role: 'Financial Secretary',
      content: isMobile ? 'AGFMA transformed how we manage finances. The transparency is unmatched.' : 'AGFMA has transformed how we manage our association\'s finances. The transparency and ease of use are unmatched.',
      rating: 5,
      avatar: 'https://ui-avatars.com/api/?name=John+Okonkwo&background=3B82F6&color=fff'
    },
    {
      name: 'Ada Eze',
      role: 'Member',
      content: isMobile ? 'Paying dues has never been easier. Smooth and secure!' : 'Paying my dues has never been easier. The mobile experience is smooth and secure.',
      rating: 5,
      avatar: 'https://ui-avatars.com/api/?name=Ada+Eze&background=10B981&color=fff'
    },
    {
      name: 'Michael Okafor',
      role: 'Chairman',
      content: isMobile ? 'Complete visibility into our financial status. Highly recommended!' : 'The reporting features give us complete visibility into our financial status. Highly recommended!',
      rating: 5,
      avatar: 'https://ui-avatars.com/api/?name=Michael+Okafor&background=8B5CF6&color=fff'
    }
  ];

//   const handleGetStarted = () => {
//     navigate('/login');
//   };
const handleGetStarted = () => {
    window.open(
      "https://wa.me/2347062780839?text=Hello%20I%20want%20to%20get%20started",
      "_blank"
    );
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 bg-black/80 backdrop-blur-md z-50 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">F</span>
              </div>
              <span className="font-bold text-xl bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Finlight
              </span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <a href="#home" className="text-gray-300 hover:text-cyan-400 transition-colors">Home</a>
              <a href="#features" className="text-gray-300 hover:text-cyan-400 transition-colors">Features</a>
              <a href="#pricing" className="text-gray-300 hover:text-cyan-400 transition-colors">Pricing</a>
              <a href="#testimonials" className="text-gray-300 hover:text-cyan-400 transition-colors">Testimonials</a>
              <a href="#contact" className="text-gray-300 hover:text-cyan-400 transition-colors">Contact</a>
            </div>
            
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-gray-800 active:bg-gray-700 transition-colors"
            >
              {mobileMenuOpen ? <X className="h-5 w-5 text-gray-300" /> : <Menu className="h-5 w-5 text-gray-300" />}
            </button>
            
            <button
                          onClick={() => { navigate("/login"); }}
              className="hidden md:flex px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-cyan-500/20 transition-all items-center gap-2"
            >
              Login
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          
          {mobileMenuOpen && (
            <div className="md:hidden py-3 border-t border-gray-800 space-y-2">
              <a href="#home" className="block py-2 text-sm text-gray-300 hover:text-cyan-400 transition-colors" onClick={() => setMobileMenuOpen(false)}>Home</a>
              <a href="#features" className="block py-2 text-sm text-gray-300 hover:text-cyan-400 transition-colors" onClick={() => setMobileMenuOpen(false)}>Features</a>
              <a href="#pricing" className="block py-2 text-sm text-gray-300 hover:text-cyan-400 transition-colors" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
              <a href="#testimonials" className="block py-2 text-sm text-gray-300 hover:text-cyan-400 transition-colors" onClick={() => setMobileMenuOpen(false)}>Testimonials</a>
              <a href="#contact" className="block py-2 text-sm text-gray-300 hover:text-cyan-400 transition-colors" onClick={() => setMobileMenuOpen(false)}>Contact</a>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                                  navigate("/login");
                              }}
                className="w-full mt-2 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2"
              >
                Login
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="pt-24 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className={`${isMobile ? 'flex flex-col' : 'grid md:grid-cols-2'} gap-12 items-center`}>
            <div className="animate-on-scroll" id="hero-text">
              <div className={`inline-flex items-center gap-2 bg-cyan-500/10 rounded-full ${isMobile ? 'px-3 py-1.5 mb-4' : 'px-4 py-2 mb-6'} border border-cyan-500/20`}>
                <Shield className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} text-cyan-400`} />
                <span className={`${isMobile ? 'text-xs' : 'text-sm'} text-cyan-400 font-medium`}>Secure & Reliable</span>
              </div>
              
              <h1 className={`${isMobile ? 'text-2xl' : 'text-4xl md:text-5xl lg:text-6xl'} font-bold text-white ${isMobile ? 'mb-3' : 'mb-6'} leading-tight`}>
                Modern Financial Management for{' '}
                <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                  {isMobile ? 'Associations' : 'Organizations'}
                </span>
              </h1>
              
              <p className={`${isMobile ? 'text-sm mb-6' : 'text-lg mb-8'} text-gray-400 leading-relaxed`}>
                {isMobile 
                  ? 'Streamline financial operations. Track payments, manage members, and generate reports with ease.'
                  : 'Streamline your community\'s financial operations with our comprehensive platform. Track payments, manage members, and generate reports with ease.'
                }
              </p>
              
              <div className={`flex ${isMobile ? 'flex-col gap-3' : 'flex-col sm:flex-row gap-4'}`}>
                <button
                  onClick={handleGetStarted}
                  className={`${isMobile ? 'px-5 py-2.5 text-sm' : 'px-6 py-3 text-base'} bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-cyan-500/25 transition-all flex items-center justify-center gap-2`}
                >
                  Get Started
                  <ArrowRight className={isMobile ? "h-4 w-4" : "h-5 w-5"} />
                </button>
                
                <button
                  onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                  className={`${isMobile ? 'px-5 py-2.5 text-sm' : 'px-6 py-3 text-base'} border border-gray-700 text-gray-300 rounded-xl font-semibold hover:border-cyan-500 hover:text-cyan-400 transition-all`}
                >
                  Learn More
                </button>
              </div>
              
              <div className={`flex items-center gap-6 mt-8 pt-4`}>
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`${isMobile ? 'w-8 h-8 text-xs' : 'w-10 h-10'} rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 border-2 border-black flex items-center justify-center text-white font-bold`}>
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} fill-yellow-400 text-yellow-400`} />
                    ))}
                  </div>
                  <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-500`}>Trusted by 500+ members</p>
                </div>
              </div>
            </div>
            
            {/* Hero Image - Now visible on mobile too */}
            <div className="relative animate-on-scroll" id="hero-image">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-3xl blur-3xl opacity-20 animate-pulse"></div>
                <div className="relative bg-gradient-to-br from-gray-900 to-black rounded-3xl shadow-2xl p-6 border border-gray-800">
                  <div className="bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl p-6 text-white mb-4">
                    <div className="flex justify-between items-center mb-4">
                      <Wallet className="h-8 w-8" />
                      <span className="text-sm opacity-90">Account Summary</span>
                    </div>
                    <p className="text-3xl font-bold">₦2,450,000</p>
                    <p className="text-sm opacity-90 mt-1">Total Contributions</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <CreditCard className="h-5 w-5 text-green-400" />
                        <span className="text-sm text-gray-300">Recent Payment</span>
                      </div>
                      <span className="font-semibold text-white">₦25,000</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <TrendingUp className="h-5 w-5 text-cyan-400" />
                        <span className="text-sm text-gray-300">Active Members</span>
                      </div>
                      <span className="font-semibold text-white">342</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className={`${isMobile ? 'py-10' : 'py-16'} bg-black/50`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className={`grid ${isMobile ? 'grid-cols-2 gap-3' : 'grid-cols-2 md:grid-cols-4 gap-6'}`}>
            {stats.map((stat, index) => (
              <div 
                key={index}
                className={`text-center ${isMobile ? 'p-3' : 'p-6'} bg-gradient-to-br from-gray-900 to-black rounded-2xl border border-gray-800 animate-on-scroll hover:border-cyan-500/50 transition-all`}
                id={`stat-${index}`}
              >
                <div className={`inline-flex items-center justify-center ${isMobile ? 'w-8 h-8' : 'w-12 h-12'} bg-cyan-500/10 rounded-xl mb-2 text-cyan-400 mx-auto`}>
                  {stat.icon}
                </div>
                <div className={`${isMobile ? 'text-base' : 'text-2xl'} font-bold text-white`}>{stat.value}</div>
                <div className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-500 mt-0.5`}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className={`${isMobile ? 'py-10' : 'py-20'} px-4`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className={`${isMobile ? 'text-2xl' : 'text-4xl'} font-bold text-white mb-4`}>
              Everything you need to manage finances
            </h2>
            <p className={`${isMobile ? 'text-sm' : 'text-lg'} text-gray-400 max-w-2xl mx-auto`}>
              Powerful features designed to simplify financial management for community organizations
            </p>
          </div>
          
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'md:grid-cols-2 lg:grid-cols-3 gap-8'}`}>
            {features.map((feature, index) => (
              <div
                key={index}
                className={`group ${isMobile ? 'p-4' : 'p-6'} bg-gradient-to-br from-gray-900 to-black rounded-2xl border border-gray-800 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10 transition-all animate-on-scroll`}
                id={`feature-${index}`}
              >
                <div className={`bg-gradient-to-r ${feature.color} rounded-xl flex items-center justify-center text-white ${isMobile ? 'w-10 h-10 mb-3' : 'w-12 h-12 mb-4'}`}>
                  {feature.icon}
                </div>
                <h3 className={`${isMobile ? 'text-base' : 'text-xl'} font-semibold text-white mb-2`}>{feature.title}</h3>
                <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-400 leading-relaxed`}>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className={`${isMobile ? 'py-10' : 'py-20'} px-4 bg-gradient-to-b from-black to-gray-900`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className={`${isMobile ? 'text-2xl' : 'text-4xl'} font-bold text-white mb-4`}>
              Simple, Transparent Pricing
            </h2>
            <p className={`${isMobile ? 'text-sm' : 'text-lg'} text-gray-400 max-w-2xl mx-auto`}>
              Choose the perfect plan for your organization's needs
            </p>
            <p className="text-xs text-gray-500 mt-2">All prices in Nigerian Naira (₦)</p>
          </div>
          
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-6' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'}`}>
            {pricingPlans.map((plan, index) => (
              <div
                key={index}
                className={`relative rounded-2xl p-6 bg-gradient-to-br ${plan.gradient} border ${plan.borderColor} transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                  plan.recommended ? 'ring-2 ring-cyan-400 shadow-xl shadow-cyan-500/20' : ''
                } ${plan.isHighlighted ? 'md:scale-105' : ''}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold px-4 py-1 rounded-full">
                      🔥 Popular
                    </span>
                  </div>
                )}
                {plan.recommended && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xs font-bold px-4 py-1 rounded-full">
                      ⭐ Recommended
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                  <div className="text-4xl font-bold text-cyan-400">{plan.price}</div>
                  {plan.period && <p className="text-xs text-gray-400 mt-1">{plan.period}</p>}
                  <div className="mt-3 inline-block px-3 py-1 bg-white/5 rounded-full">
                    <span className="text-sm text-gray-300">👥 {plan.memberSlots} {typeof plan.memberSlots === 'number' ? 'Members' : 'Members'}</span>
                  </div>
                </div>
                
                <div className="space-y-3 mb-6">
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-cyan-400 flex-shrink-0" />
                      <span className="text-sm text-gray-300">{feature}</span>
                    </div>
                  ))}
                </div>
                
                <button
                  onClick={handleGetStarted}
                  className={`w-full py-3 bg-gradient-to-r ${plan.buttonGradient} text-white rounded-xl font-semibold hover:shadow-lg transition-all ${plan.recommended ? 'hover:shadow-cyan-500/25' : ''}`}
                >
                  {plan.buttonText}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className={`${isMobile ? 'py-10' : 'py-20'} px-4 bg-gradient-to-b from-gray-900 to-black`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className={`${isMobile ? 'text-2xl' : 'text-4xl'} font-bold text-white mb-4`}>
              What our members say
            </h2>
            <p className={`${isMobile ? 'text-sm' : 'text-lg'} text-gray-400 max-w-2xl mx-auto`}>
              Join thousands of satisfied users who trust AGFMA for their financial management
            </p>
          </div>
          
          <div className={`grid ${isMobile ? 'space-y-4' : 'md:grid-cols-2 lg:grid-cols-3 gap-8'}`}>
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className={`bg-gradient-to-br from-gray-900 to-black rounded-2xl ${isMobile ? 'p-4' : 'p-6'} border border-gray-800 hover:border-cyan-500/50 transition-all animate-on-scroll`}
                id={`testimonial-${index}`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name}
                    className={`${isMobile ? 'w-10 h-10' : 'w-12 h-12'} rounded-full`}
                  />
                  <div>
                    <h4 className={`${isMobile ? 'text-sm' : 'text-base'} font-semibold text-white`}>{testimonial.name}</h4>
                    <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-500`}>{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex gap-1 mb-2">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} fill-yellow-400 text-yellow-400`} />
                  ))}
                </div>
                <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-400 leading-relaxed`}>"{testimonial.content}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={`${isMobile ? 'py-10' : 'py-20'} px-4`}>
        <div className="max-w-5xl mx-auto text-center">
          <div className="bg-gradient-to-r from-cyan-600 to-blue-700 rounded-3xl ${isMobile ? 'p-6' : 'p-12'} text-white">
            <h2 className={`${isMobile ? 'text-xl' : 'text-3xl md:text-4xl'} font-bold mb-3`}>
              Ready to transform your financial management?
            </h2>
            <p className={`${isMobile ? 'text-xs mb-4' : 'text-lg mb-8'} text-cyan-100 max-w-2xl mx-auto`}>
              Join hundreds of communities already using AGFMA to streamline their financial operations
            </p>
            <button
              onClick={handleGetStarted}
              className={`${isMobile ? 'px-5 py-2.5 text-sm' : 'px-8 py-3 text-base'} bg-white text-blue-600 rounded-xl font-semibold hover:shadow-lg transition-all inline-flex items-center gap-2`}
            >
              Get Started Now
              <ArrowRight className={isMobile ? "h-4 w-4" : "h-5 w-5"} />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-black text-white py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4">
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-6' : 'md:grid-cols-4 gap-8'}`}>
            <div className="text-center md:text-left">
              <div className={`flex items-center ${isMobile ? 'justify-center' : ''} gap-2 mb-4`}>
                <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <span className="font-bold text-lg">A</span>
                </div>
                <span className="font-bold text-xl">AGFMA</span>
              </div>
              <p className="text-gray-400 text-sm text-center md:text-left">
                Modern financial management for age grades and community organizations.
              </p>
            </div>
            
            <div className="text-center md:text-left">
              <h4 className="font-semibold mb-4 text-gray-300">Quick Links</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#home" className="hover:text-cyan-400 transition-colors">Home</a></li>
                <li><a href="#features" className="hover:text-cyan-400 transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-cyan-400 transition-colors">Pricing</a></li>
                <li><a href="#testimonials" className="hover:text-cyan-400 transition-colors">Testimonials</a></li>
                <li><button onClick={handleGetStarted} className="hover:text-cyan-400 transition-colors">Login</button></li>
              </ul>
            </div>
            
            <div className="text-center md:text-left">
              <h4 className="font-semibold mb-4 text-gray-300">Contact</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li className={`flex items-center ${isMobile ? 'justify-center' : ''} gap-2`}>
                  <Mail className="h-4 w-4" />
                  <span>support@agfma.com</span>
                </li>
                <li className={`flex items-center ${isMobile ? 'justify-center' : ''} gap-2`}>
                  <Phone className="h-4 w-4" />
                  <span>+234 123 456 7890</span>
                </li>
                <li className={`flex items-center ${isMobile ? 'justify-center' : ''} gap-2`}>
                  <MapPin className="h-4 w-4" />
                  <span>Lagos, Nigeria</span>
                </li>
              </ul>
            </div>
            
            <div className="text-center md:text-left">
              <h4 className="font-semibold mb-4 text-gray-300">Security</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li className={`flex items-center ${isMobile ? 'justify-center' : ''} gap-2`}>
                  <Lock className="h-4 w-4" />
                  <span>256-bit SSL Encryption</span>
                </li>
                <li className={`flex items-center ${isMobile ? 'justify-center' : ''} gap-2`}>
                  <Shield className="h-4 w-4" />
                  <span>PCI DSS Compliant</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-500 text-sm">
            <p>&copy; 2024 AGFMA. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;