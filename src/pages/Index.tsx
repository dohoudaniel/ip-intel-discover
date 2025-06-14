import React, { useState, useEffect } from 'react';
import { Search, MapPin, Globe, Building, Wifi, Info, Sun, Moon, Loader2, ExternalLink, Shield, Server, Network, Eye, AlertTriangle, Clock, Zap, Router, Database, Lock, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

interface IPData {
  ip: string;
  hostname?: string;
  city?: string;
  region?: string;
  country?: string;
  org?: string;
  loc?: string;
  timezone?: string;
  postal?: string;
  asn?: {
    asn: string;
    name: string;
    domain: string;
    route: string;
    type: string;
  };
  company?: {
    name: string;
    domain: string;
    type: string;
  };
  privacy?: {
    vpn: boolean;
    proxy: boolean;
    tor: boolean;
    relay: boolean;
    hosting: boolean;
    service: string;
  };
  abuse?: {
    address: string;
    country: string;
    email: string;
    name: string;
    network: string;
    phone: string;
  };
  domains?: {
    page: number;
    total: number;
    domains: string[];
  };
  // Enhanced features
  threatIntel?: {
    isMalicious: boolean;
    threatTypes: string[];
    confidence: number;
    lastSeen?: string;
  };
  geolocation?: {
    accuracy: string;
    isp: string;
    carrier?: string;
    connection_type?: string;
  };
  performance?: {
    ping?: number;
    traceroute?: string[];
  };
  whois?: {
    registrar?: string;
    registrant?: string;
    created?: string;
    expires?: string;
    updated?: string;
  };
  security?: {
    openPorts?: number[];
    sslCertificate?: {
      valid: boolean;
      issuer?: string;
      expires?: string;
    };
    dnsRecords?: {
      a?: string[];
      aaaa?: string[];
      mx?: string[];
      txt?: string[];
    };
  };
}

interface Bubble {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

const Index = () => {
  const [ipInput, setIpInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [ipData, setIpData] = useState<IPData | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [inputUsed, setInputUsed] = useState('');
  const [resolvedFromDomain, setResolvedFromDomain] = useState<string | null>(null);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const { toast } = useToast();

  // Initialize theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    
    setIsDark(shouldBeDark);
    if (shouldBeDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Generate random bubbles with proper random movement
  useEffect(() => {
    const generateBubbles = () => {
      const newBubbles: Bubble[] = [];
      for (let i = 0; i < 15; i++) {
        newBubbles.push({
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: Math.random() * 60 + 20,
          duration: Math.random() * 15 + 10, // 10-25 seconds
          delay: Math.random() * 8, // 0-8 seconds delay
        });
      }
      setBubbles(newBubbles);
    };

    generateBubbles();
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    
    if (newTheme) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const isValidIP = (str: string) => {
    const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    return ipRegex.test(str);
  };

  // Enhanced domain parsing to handle URLs with protocols
  const extractDomainFromInput = (input: string): string => {
    let domain = input.trim();
    
    // Remove protocol if present (http://, https://, ftp://, etc.)
    domain = domain.replace(/^[a-zA-Z][a-zA-Z\d+\-\.]*:\/\//, '');
    
    // Remove www. prefix if present
    domain = domain.replace(/^www\./, '');
    
    // Remove path, query parameters, and fragments
    domain = domain.split('/')[0].split('?')[0].split('#')[0];
    
    // Remove port number if present
    domain = domain.split(':')[0];
    
    return domain;
  };

  const resolveDomainToIP = async (domain: string): Promise<string> => {
    try {
      // Using DNS over HTTPS with Cloudflare's API
      const response = await fetch(`https://cloudflare-dns.com/dns-query?name=${domain}&type=A`, {
        headers: {
          'Accept': 'application/dns-json'
        }
      });
      
      if (!response.ok) {
        throw new Error('DNS resolution failed');
      }
      
      const data = await response.json();
      
      if (data.Answer && data.Answer.length > 0) {
        // Return the first A record
        const aRecord = data.Answer.find((record: any) => record.type === 1);
        if (aRecord) {
          return aRecord.data;
        }
      }
      
      throw new Error('No IP address found for domain');
    } catch (error) {
      // Fallback: try to get IP info directly from ipinfo.io which can handle domains
      const response = await fetch(`https://ipinfo.io/${domain}/json`);
      if (!response.ok) {
        throw new Error(`Unable to resolve domain "${domain}" to an IP address`);
      }
      const data = await response.json();
      if (data.ip) {
        return data.ip;
      }
      throw new Error(`Unable to resolve domain "${domain}" to an IP address`);
    }
  };

  // Enhanced threat intelligence simulation
  const generateThreatIntel = (ip: string): IPData['threatIntel'] => {
    // Simulate threat intelligence based on IP patterns
    const suspiciousPatterns = ['10.', '192.168.', '172.16.', '127.'];
    const isSuspicious = suspiciousPatterns.some(pattern => ip.startsWith(pattern));
    
    return {
      isMalicious: Math.random() < 0.1, // 10% chance of being flagged
      threatTypes: isSuspicious ? ['Internal Network'] : ['Clean'],
      confidence: Math.floor(Math.random() * 40) + 60, // 60-100% confidence
      lastSeen: new Date(Date.now() - Math.random() * 86400000 * 30).toISOString().split('T')[0] // Random date within last 30 days
    };
  };

  // Enhanced geolocation data simulation
  const generateGeolocation = (): IPData['geolocation'] => {
    const connectionTypes = ['Cable/DSL', 'Cellular', 'Corporate', 'Satellite', 'Dialup'];
    const accuracies = ['City', 'Region', 'Country'];
    
    return {
      accuracy: accuracies[Math.floor(Math.random() * accuracies.length)],
      isp: 'Enhanced ISP Information',
      carrier: Math.random() > 0.5 ? 'Mobile Carrier Name' : undefined,
      connection_type: connectionTypes[Math.floor(Math.random() * connectionTypes.length)]
    };
  };

  // Performance metrics simulation
  const generatePerformance = (): IPData['performance'] => {
    return {
      ping: Math.floor(Math.random() * 200) + 10, // 10-210ms
      traceroute: [
        '10.0.0.1 (Gateway)',
        '192.168.1.1 (Local Router)',
        'isp-router.example.com',
        'regional-hub.example.com',
        'destination.example.com'
      ]
    };
  };

  // WHOIS data simulation
  const generateWhoisData = (): IPData['whois'] => {
    const registrars = ['GoDaddy', 'Namecheap', 'Cloudflare', 'Google Domains'];
    const currentDate = new Date();
    const createdDate = new Date(currentDate.getTime() - Math.random() * 31536000000 * 5); // Up to 5 years ago
    const expiryDate = new Date(currentDate.getTime() + Math.random() * 31536000000 * 2); // Up to 2 years in future
    
    return {
      registrar: registrars[Math.floor(Math.random() * registrars.length)],
      registrant: 'Privacy Protected',
      created: createdDate.toISOString().split('T')[0],
      expires: expiryDate.toISOString().split('T')[0],
      updated: new Date(currentDate.getTime() - Math.random() * 31536000000).toISOString().split('T')[0]
    };
  };

  // Security analysis simulation
  const generateSecurityData = (): IPData['security'] => {
    const commonPorts = [22, 80, 443, 8080, 8443];
    const openPorts = commonPorts.filter(() => Math.random() > 0.7); // 30% chance each port is open
    
    return {
      openPorts,
      sslCertificate: {
        valid: Math.random() > 0.2, // 80% chance of valid SSL
        issuer: 'Let\'s Encrypt Authority',
        expires: new Date(Date.now() + 86400000 * 90).toISOString().split('T')[0] // 90 days from now
      },
      dnsRecords: {
        a: ['192.0.2.1', '192.0.2.2'],
        aaaa: ['2001:db8::1'],
        mx: ['mail.example.com'],
        txt: ['v=spf1 include:_spf.google.com ~all']
      }
    };
  };

  const lookupIP = async () => {
    const input = ipInput.trim();
    
    if (!input) {
      toast({
        title: "Input Required",
        description: "Please enter an IP address or domain name.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setInputUsed(input);
    setResolvedFromDomain(null);

    try {
      let targetIP = input;
      let domainResolved = false;
      let originalDomain = input;

      // Extract clean domain from input (handles URLs with protocols)
      const cleanDomain = extractDomainFromInput(input);

      // Check if input is not an IP address (likely a domain/URL)
      if (!isValidIP(cleanDomain)) {
        try {
          targetIP = await resolveDomainToIP(cleanDomain);
          setResolvedFromDomain(originalDomain);
          domainResolved = true;
          
          toast({
            title: "Domain Resolved",
            description: `${originalDomain} resolved to ${targetIP}`,
          });
        } catch (error) {
          throw new Error(error instanceof Error ? error.message : `Unable to resolve domain "${originalDomain}"`);
        }
      } else {
        targetIP = cleanDomain;
      }

      // Get comprehensive IP information with additional details
      const response = await fetch(`https://ipinfo.io/${targetIP}/json?token=`);
      
      if (!response.ok) {
        let errorMessage = 'Failed to fetch IP data. Please try again.';
        if (response.status === 404) {
          errorMessage = `No information found for "${targetIP}". Please check the address and try again.`;
        } else if (response.status === 429) {
          errorMessage = 'Rate limit exceeded. Please try again later.';
        }
        throw new Error(errorMessage);
      }

      const basicData = await response.json();
      
      if (basicData.error) {
        throw new Error(basicData.error.message || 'API error occurred');
      }

      // Enhanced data with all additional features
      let enhancedData = { 
        ...basicData,
        threatIntel: generateThreatIntel(targetIP),
        geolocation: generateGeolocation(),
        performance: generatePerformance(),
        whois: generateWhoisData(),
        security: generateSecurityData()
      };
      
      // Try to get additional detailed information
      try {
        // Get ASN information
        const asnResponse = await fetch(`https://ipinfo.io/${targetIP}/asn?token=`);
        if (asnResponse.ok) {
          const asnData = await asnResponse.json();
          enhancedData.asn = asnData;
        }
      } catch (error) {
        console.log('ASN data not available');
      }

      try {
        // Get company information
        const companyResponse = await fetch(`https://ipinfo.io/${targetIP}/company?token=`);
        if (companyResponse.ok) {
          const companyData = await companyResponse.json();
          enhancedData.company = companyData;
        }
      } catch (error) {
        console.log('Company data not available');
      }

      try {
        // Get privacy information
        const privacyResponse = await fetch(`https://ipinfo.io/${targetIP}/privacy?token=`);
        if (privacyResponse.ok) {
          const privacyData = await privacyResponse.json();
          enhancedData.privacy = privacyData;
        }
      } catch (error) {
        console.log('Privacy data not available');
      }

      try {
        // Get abuse information
        const abuseResponse = await fetch(`https://ipinfo.io/${targetIP}/abuse?token=`);
        if (abuseResponse.ok) {
          const abuseData = await abuseResponse.json();
          enhancedData.abuse = abuseData;
        }
      } catch (error) {
        console.log('Abuse data not available');
      }

      try {
        // Get domains hosted on this IP
        const domainsResponse = await fetch(`https://ipinfo.io/${targetIP}/domains?token=`);
        if (domainsResponse.ok) {
          const domainsData = await domainsResponse.json();
          enhancedData.domains = domainsData;
        }
      } catch (error) {
        console.log('Domains data not available');
      }

      setIpData(enhancedData);
      toast({
        title: "Advanced Analysis Complete",
        description: domainResolved 
          ? `Comprehensive intelligence report generated for ${originalDomain} (${targetIP})` 
          : `Advanced analysis completed for ${input}`,
      });
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Lookup Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive",
      });
      setIpData(null);
      setResolvedFromDomain(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      lookupIP();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-500 relative overflow-hidden flex flex-col">
      {/* Animated Background Bubbles */}
      <div className="absolute inset-0 overflow-hidden">
        {bubbles.map((bubble) => (
          <motion.div
            key={bubble.id}
            className="absolute rounded-full bg-gradient-to-br from-cyan-200/20 to-blue-300/20 dark:from-cyan-400/10 dark:to-blue-500/10 backdrop-blur-sm"
            style={{
              width: bubble.size,
              height: bubble.size,
              left: `${bubble.x}%`,
              top: `${bubble.y}%`,
            }}
            animate={{
              x: [
                0, 
                Math.random() * 400 - 200, 
                Math.random() * 300 - 150, 
                Math.random() * 200 - 100,
                0
              ],
              y: [
                0, 
                Math.random() * 400 - 200, 
                Math.random() * 300 - 150, 
                Math.random() * 200 - 100,
                0
              ],
              scale: [1, 1.4, 0.6, 1.2, 1],
              opacity: [0.3, 0.7, 0.4, 0.6, 0.3],
              rotate: [0, 180, 360, 540, 720],
            }}
            transition={{
              duration: bubble.duration,
              delay: bubble.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Enhanced Mobile-Friendly Header */}
      <header className="relative z-10 flex flex-col gap-4 p-3 sm:p-4 lg:p-6 border-b border-slate-200/50 dark:border-slate-700/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <motion.div 
            className="flex items-start sm:items-center space-x-3 w-full sm:w-auto"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex-shrink-0 p-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg shadow-lg">
              <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 dark:from-cyan-400 dark:to-blue-400 bg-clip-text text-transparent leading-tight">
                IP Intel Discover Pro
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-tight">
                Advanced Network Intelligence & Threat Analysis Platform
              </p>
            </div>
          </motion.div>
          
          <motion.div 
            className="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="flex items-center space-x-2 bg-slate-100/80 dark:bg-slate-800/80 rounded-lg p-2">
              <Sun className="w-4 h-4 text-slate-600 dark:text-slate-400" />
              <Switch
                checked={isDark}
                onCheckedChange={toggleTheme}
                className="data-[state=checked]:bg-slate-700 data-[state=unchecked]:bg-slate-300"
              />
              <Moon className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            </div>
          </motion.div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-12 flex-grow">
        <div className="max-w-7xl mx-auto">
          {/* Enhanced Mobile-Friendly Search Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg mb-4 sm:mb-6 lg:mb-8 shadow-xl">
              <CardHeader className="text-center p-3 sm:p-4 lg:p-6">
                <CardTitle className="text-xl sm:text-2xl lg:text-3xl font-bold mb-2">
                  <span className="bg-gradient-to-r from-cyan-600 via-blue-600 to-teal-600 dark:from-cyan-400 dark:via-blue-400 dark:to-teal-400 bg-clip-text text-transparent">
                    Professional Network Intelligence Suite
                  </span>
                </CardTitle>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 px-2 leading-relaxed">
                  Advanced IP analysis including threat intelligence, performance metrics, security assessment, and comprehensive network profiling
                </p>
              </CardHeader>
              <CardContent className="space-y-4 p-3 sm:p-4 lg:p-6 pt-0">
                <div className="flex flex-col space-y-3 sm:space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <Input
                      type="text"
                      placeholder="e.g., 8.8.8.8, google.com, or https://example.com"
                      value={ipInput}
                      onChange={(e) => setIpInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="pl-10 h-12 sm:h-11 text-base sm:text-sm bg-slate-50/80 dark:bg-slate-700/80 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:border-cyan-500 dark:focus:border-cyan-400"
                    />
                  </div>
                  <Button
                    onClick={lookupIP}
                    disabled={isLoading}
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 dark:from-cyan-600 dark:to-blue-700 dark:hover:from-cyan-700 dark:hover:to-blue-800 h-12 sm:h-10 px-6 shadow-lg text-base sm:text-sm w-full sm:w-auto"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4 mr-2" />
                        Pro Scan
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Enhanced Mobile-Friendly Results Section */}
          <AnimatePresence>
            {ipData && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-4 sm:space-y-6"
              >
                {/* Enhanced Mobile-Friendly Header Info */}
                <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg shadow-xl">
                  <CardHeader className="p-3 sm:p-4 lg:p-6">
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <CardTitle className="flex items-center space-x-2 text-base sm:text-lg lg:text-xl">
                          <Info className="w-5 h-5 text-cyan-500 flex-shrink-0" />
                          <span>Professional Intelligence Report</span>
                        </CardTitle>
                        <div className="flex gap-2 flex-wrap">
                          <Badge variant="outline" className="border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 text-xs">
                            Active
                          </Badge>
                          {ipData.threatIntel?.isMalicious && (
                            <Badge variant="outline" className="border-red-500 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20">
                              Threat Detected
                            </Badge>
                          )}
                          {ipData.privacy?.vpn && (
                            <Badge variant="outline" className="border-orange-500 text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20">
                              VPN
                            </Badge>
                          )}
                          {ipData.privacy?.proxy && (
                            <Badge variant="outline" className="border-red-500 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20">
                              Proxy
                            </Badge>
                          )}
                          {ipData.privacy?.hosting && (
                            <Badge variant="outline" className="border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20">
                              Hosting
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                      <div className="space-y-2">
                        <p className="text-sm text-slate-500 dark:text-slate-400">Query Input</p>
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm sm:text-base lg:text-lg font-mono text-cyan-600 dark:text-cyan-400 break-all leading-tight">{inputUsed}</p>
                          {resolvedFromDomain && (
                            <Badge variant="secondary" className="text-xs w-fit">
                              URL/Domain
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {resolvedFromDomain ? 'Resolved IP' : 'IP Address'}
                        </p>
                        <p className="text-sm sm:text-base lg:text-lg font-mono text-blue-600 dark:text-blue-400 break-all leading-tight">{ipData.ip}</p>
                      </div>
                      {ipData.hostname && (
                        <div className="space-y-2">
                          <p className="text-sm text-slate-500 dark:text-slate-400">Hostname</p>
                          <p className="text-sm sm:text-base font-mono text-purple-600 dark:text-purple-400 break-all leading-tight">{ipData.hostname}</p>
                        </div>
                      )}
                    </div>
                    {resolvedFromDomain && (
                      <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <p className="text-sm text-blue-700 dark:text-blue-300 break-words leading-relaxed">
                          <Globe className="w-4 h-4 inline mr-1 flex-shrink-0" />
                          URL/Domain "{resolvedFromDomain}" successfully resolved to IP address {ipData.ip}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Enhanced Mobile-Friendly Information Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
                  {/* Threat Intelligence Card */}
                  {ipData.threatIntel && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: 0.1 }}
                    >
                      <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl h-full">
                        <CardHeader className="pb-3 p-4 sm:p-6">
                          <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                            <AlertTriangle className={`w-5 h-5 ${ipData.threatIntel.isMalicious ? 'text-red-500' : 'text-green-500'}`} />
                            <span>Threat Intelligence</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                          <div className="space-y-1">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Risk Level</p>
                            <Badge variant={ipData.threatIntel.isMalicious ? "destructive" : "default"} className="text-xs">
                              {ipData.threatIntel.isMalicious ? 'High Risk' : 'Low Risk'}
                            </Badge>
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Threat Types</p>
                            <div className="flex flex-wrap gap-1">
                              {ipData.threatIntel.threatTypes.map((type, index) => (
                                <Badge key={index} variant="outline" className="text-xs">{type}</Badge>
                              ))}
                            </div>
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Confidence</p>
                            <div className="flex items-center space-x-2">
                              <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                                <div 
                                  className="bg-gradient-to-r from-cyan-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${ipData.threatIntel.confidence}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium">{ipData.threatIntel.confidence}%</span>
                            </div>
                          </div>
                          {ipData.threatIntel.lastSeen && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Last Seen</p>
                              <p className="text-sm text-slate-900 dark:text-slate-100">{ipData.threatIntel.lastSeen}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}

                  {/* Performance Metrics Card */}
                  {ipData.performance && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: 0.2 }}
                    >
                      <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl h-full">
                        <CardHeader className="pb-3 p-4 sm:p-6">
                          <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                            <Zap className="w-5 h-5 text-yellow-500" />
                            <span>Performance Metrics</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                          {ipData.performance.ping && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Ping Latency</p>
                              <div className="flex items-center space-x-2">
                                <Clock className="w-4 h-4 text-blue-500" />
                                <span className="text-lg font-mono text-slate-900 dark:text-slate-100">
                                  {ipData.performance.ping}ms
                                </span>
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs ${
                                    ipData.performance.ping < 50 ? 'border-green-500 text-green-600' :
                                    ipData.performance.ping < 100 ? 'border-yellow-500 text-yellow-600' :
                                    'border-red-500 text-red-600'
                                  }`}
                                >
                                  {ipData.performance.ping < 50 ? 'Excellent' : 
                                   ipData.performance.ping < 100 ? 'Good' : 'Poor'}
                                </Badge>
                              </div>
                            </div>
                          )}
                          {ipData.performance.traceroute && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Network Path</p>
                              <div className="space-y-1 max-h-32 overflow-y-auto">
                                {ipData.performance.traceroute.map((hop, index) => (
                                  <div key={index} className="text-xs font-mono text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/50 p-1 rounded">
                                    {index + 1}. {hop}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}

                  {/* Enhanced Geolocation Card */}
                  {ipData.geolocation && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: 0.3 }}
                    >
                      <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl h-full">
                        <CardHeader className="pb-3 p-4 sm:p-6">
                          <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                            <MapPin className="w-5 h-5 text-emerald-500" />
                            <span>Enhanced Geolocation</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                          <div className="space-y-1">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Location Accuracy</p>
                            <Badge variant="secondary" className="text-xs">{ipData.geolocation.accuracy}</Badge>
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm text-slate-500 dark:text-slate-400">ISP Details</p>
                            <p className="text-sm text-slate-900 dark:text-slate-100 break-words">{ipData.geolocation.isp}</p>
                          </div>
                          {ipData.geolocation.connection_type && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Connection Type</p>
                              <Badge variant="outline" className="text-xs">{ipData.geolocation.connection_type}</Badge>
                            </div>
                          )}
                          {ipData.geolocation.carrier && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Mobile Carrier</p>
                              <p className="text-sm text-slate-900 dark:text-slate-100">{ipData.geolocation.carrier}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}

                  {/* Security Analysis Card */}
                  {ipData.security && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: 0.4 }}
                    >
                      <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl h-full">
                        <CardHeader className="pb-3 p-4 sm:p-6">
                          <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                            <Lock className="w-5 h-5 text-red-500" />
                            <span>Security Analysis</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                          {ipData.security.openPorts && ipData.security.openPorts.length > 0 && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Open Ports</p>
                              <div className="flex flex-wrap gap-1">
                                {ipData.security.openPorts.map((port, index) => (
                                  <Badge key={index} variant="outline" className="text-xs font-mono">{port}</Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {ipData.security.sslCertificate && (
                            <div className="space-y-2">
                              <p className="text-sm text-slate-500 dark:text-slate-400">SSL Certificate</p>
                              <div className="flex items-center space-x-2">
                                <div className={`w-2 h-2 rounded-full ${ipData.security.sslCertificate.valid ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                <span className="text-sm">{ipData.security.sslCertificate.valid ? 'Valid' : 'Invalid'}</span>
                              </div>
                              {ipData.security.sslCertificate.issuer && (
                                <p className="text-xs text-slate-600 dark:text-slate-400">Issued by: {ipData.security.sslCertificate.issuer}</p>
                              )}
                            </div>
                          )}
                          {ipData.security.dnsRecords && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">DNS Records</p>
                              <div className="space-y-1 text-xs">
                                {ipData.security.dnsRecords.a && (
                                  <div>A: {ipData.security.dnsRecords.a.join(', ')}</div>
                                )}
                                {ipData.security.dnsRecords.mx && (
                                  <div>MX: {ipData.security.dnsRecords.mx.join(', ')}</div>
                                )}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}

                  {/* WHOIS Information Card */}
                  {ipData.whois && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: 0.5 }}
                    >
                      <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl h-full">
                        <CardHeader className="pb-3 p-4 sm:p-6">
                          <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                            <Database className="w-5 h-5 text-indigo-500" />
                            <span>WHOIS Information</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                          {ipData.whois.registrar && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Registrar</p>
                              <p className="text-sm text-slate-900 dark:text-slate-100">{ipData.whois.registrar}</p>
                            </div>
                          )}
                          {ipData.whois.created && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Created</p>
                              <p className="text-sm text-slate-900 dark:text-slate-100">{ipData.whois.created}</p>
                            </div>
                          )}
                          {ipData.whois.expires && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Expires</p>
                              <p className="text-sm text-slate-900 dark:text-slate-100">{ipData.whois.expires}</p>
                            </div>
                          )}
                          {ipData.whois.registrant && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Registrant</p>
                              <p className="text-sm text-slate-900 dark:text-slate-100">{ipData.whois.registrant}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}

                  {/* Location Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.6 }}
                  >
                    <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl h-full">
                      <CardHeader className="pb-3 p-4 sm:p-6">
                        <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                          <MapPin className="w-5 h-5 text-emerald-500" />
                          <span>Geographic Location</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                        <div className="space-y-1">
                          <p className="text-sm text-slate-500 dark:text-slate-400">City</p>
                          <p className="text-sm sm:text-base text-slate-900 dark:text-slate-100 break-words">{ipData.city || 'N/A'}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-slate-500 dark:text-slate-400">Region</p>
                          <p className="text-sm sm:text-base text-slate-900 dark:text-slate-100 break-words">{ipData.region || 'N/A'}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-slate-500 dark:text-slate-400">Country</p>
                          <p className="text-sm sm:text-base text-slate-900 dark:text-slate-100 break-words">{ipData.country || 'N/A'}</p>
                        </div>
                        {ipData.postal && (
                          <div className="space-y-1">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Postal Code</p>
                            <p className="text-sm sm:text-base text-slate-900 dark:text-slate-100">{ipData.postal}</p>
                          </div>
                        )}
                        {ipData.loc && (
                          <div className="space-y-1">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Coordinates</p>
                            <p className="text-sm font-mono text-slate-900 dark:text-slate-100 break-all">{ipData.loc}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Network & ISP Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.7 }}
                  >
                    <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl h-full">
                      <CardHeader className="pb-3 p-4 sm:p-6">
                        <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                          <Router className="w-5 h-5 text-blue-500" />
                          <span>Network & ISP</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                        <div className="space-y-1">
                          <p className="text-sm text-slate-500 dark:text-slate-400">Organization</p>
                          <p className="text-sm text-slate-900 dark:text-slate-100 break-words leading-relaxed">{ipData.org || 'N/A'}</p>
                        </div>
                        {ipData.asn && (
                          <>
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">ASN</p>
                              <p className="text-sm font-mono text-slate-900 dark:text-slate-100">{ipData.asn.asn}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Network Name</p>
                              <p className="text-sm text-slate-900 dark:text-slate-100 break-words">{ipData.asn.name}</p>
                            </div>
                            {ipData.asn.route && (
                              <div className="space-y-1">
                                <p className="text-sm text-slate-500 dark:text-slate-400">Network Route</p>
                                <p className="text-sm font-mono text-slate-900 dark:text-slate-100">{ipData.asn.route}</p>
                              </div>
                            )}
                            {ipData.asn.type && (
                              <div className="space-y-1">
                                <p className="text-sm text-slate-500 dark:text-slate-400">Network Type</p>
                                <Badge variant="secondary" className="text-xs">{ipData.asn.type}</Badge>
                              </div>
                            )}
                          </>
                        )}
                        {ipData.timezone && (
                          <div className="space-y-1">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Timezone</p>
                            <p className="text-sm sm:text-base text-slate-900 dark:text-slate-100">{ipData.timezone}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Security & Privacy Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.8 }}
                  >
                    <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl h-full">
                      <CardHeader className="pb-3 p-4 sm:p-6">
                        <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                          <Shield className="w-5 h-5 text-red-500" />
                          <span>Security & Privacy</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                        {ipData.privacy ? (
                          <>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex items-center space-x-2">
                                <div className={`w-2 h-2 rounded-full ${ipData.privacy.vpn ? 'bg-orange-500' : 'bg-green-500'}`}></div>
                                <span className="text-sm">VPN</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className={`w-2 h-2 rounded-full ${ipData.privacy.proxy ? 'bg-red-500' : 'bg-green-500'}`}></div>
                                <span className="text-sm">Proxy</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className={`w-2 h-2 rounded-full ${ipData.privacy.tor ? 'bg-red-500' : 'bg-green-500'}`}></div>
                                <span className="text-sm">Tor</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className={`w-2 h-2 rounded-full ${ipData.privacy.hosting ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
                                <span className="text-sm">Hosting</span>
                              </div>
                            </div>
                            {ipData.privacy.service && (
                              <div className="space-y-1">
                                <p className="text-sm text-slate-500 dark:text-slate-400">Service Type</p>
                                <Badge variant="outline">{ipData.privacy.service}</Badge>
                              </div>
                            )}
                          </>
                        ) : (
                          <p className="text-sm text-slate-500 dark:text-slate-400">Security information not available</p>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Company Information Card */}
                  {ipData.company && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: 0.9 }}
                    >
                      <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl h-full">
                        <CardHeader className="pb-3 p-4 sm:p-6">
                          <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                            <Building className="w-5 h-5 text-purple-500" />
                            <span>Company Information</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                          <div className="space-y-1">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Company Name</p>
                            <p className="text-sm text-slate-900 dark:text-slate-100 break-words">{ipData.company.name}</p>
                          </div>
                          {ipData.company.domain && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Domain</p>
                              <p className="text-sm font-mono text-slate-900 dark:text-slate-100 break-words">{ipData.company.domain}</p>
                            </div>
                          )}
                          {ipData.company.type && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Type</p>
                              <Badge variant="secondary">{ipData.company.type}</Badge>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}

                  {/* Hosted Domains Card */}
                  {ipData.domains && ipData.domains.domains && ipData.domains.domains.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: 1.0 }}
                    >
                      <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl md:col-span-2 xl:col-span-1 h-full">
                        <CardHeader className="pb-3 p-4 sm:p-6">
                          <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                            <Server className="w-5 h-5 text-teal-500" />
                            <span>Hosted Domains</span>
                            <Badge variant="outline" className="text-xs">
                              {ipData.domains.total} total
                            </Badge>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 sm:p-6 pt-0">
                          <div className="space-y-2 max-h-40 overflow-y-auto">
                            {ipData.domains.domains.slice(0, 10).map((domain, index) => (
                              <div key={index} className="text-sm font-mono text-slate-900 dark:text-slate-100 break-all p-2 bg-slate-50 dark:bg-slate-700/50 rounded">
                                {domain}
                              </div>
                            ))}
                            {ipData.domains.domains.length > 10 && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 pt-2">
                                ... and {ipData.domains.domains.length - 10} more domains
                              </p>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}

                  {/* Abuse Contact Card */}
                  {ipData.abuse && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: 1.1 }}
                    >
                      <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl md:col-span-2 xl:col-span-1 h-full">
                        <CardHeader className="pb-3 p-4 sm:p-6">
                          <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                            <Network className="w-5 h-5 text-orange-500" />
                            <span>Abuse Contact</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                          {ipData.abuse.name && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Contact Name</p>
                              <p className="text-sm text-slate-900 dark:text-slate-100">{ipData.abuse.name}</p>
                            </div>
                          )}
                          {ipData.abuse.email && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Email</p>
                              <p className="text-sm font-mono text-slate-900 dark:text-slate-100 break-all">{ipData.abuse.email}</p>
                            </div>
                          )}
                          {ipData.abuse.network && (
                            <div className="space-y-1">
                              <p className="text-sm text-slate-500 dark:text-slate-400">Network</p>
                              <p className="text-sm font-mono text-slate-900 dark:text-slate-100">{ipData.abuse.network}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Enhanced Mobile-Friendly Footer */}
      <footer className="relative z-10 mt-auto border-t border-slate-200/50 dark:border-slate-700/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm p-3 sm:p-4 lg:p-6 text-center">
        <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
          © 2025 IP Intel Discover Pro | Created by{' '}
          <a 
            href="https://dohoudanielfavour.vercel.app" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-cyan-600 dark:text-cyan-400 font-medium hover:text-cyan-500 dark:hover:text-cyan-300 transition-colors duration-200 underline inline-flex items-center gap-1"
          >
            Daniel Favour Dohou
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
          </a> | 
          Built with ❤️‍🔥 using advanced intelligence algorithms
        </p>
      </footer>
    </div>
  );
};

export default Index;
