import React, { useState, useEffect } from 'react';
import { Search, MapPin, Globe, Building, Wifi, Info, Sun, Moon, Loader2, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

interface IPData {
  ip: string;
  city?: string;
  region?: string;
  country?: string;
  org?: string;
  loc?: string;
  timezone?: string;
  postal?: string;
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

      // Check if input is not an IP address (likely a domain)
      if (!isValidIP(input)) {
        try {
          targetIP = await resolveDomainToIP(input);
          setResolvedFromDomain(input);
          domainResolved = true;
          
          toast({
            title: "Domain Resolved",
            description: `${input} resolved to ${targetIP}`,
          });
        } catch (error) {
          throw new Error(error instanceof Error ? error.message : `Unable to resolve domain "${input}"`);
        }
      }

      // Now get IP information
      const response = await fetch(`https://ipinfo.io/${targetIP}/json`);
      
      if (!response.ok) {
        let errorMessage = 'Failed to fetch IP data. Please try again.';
        if (response.status === 404) {
          errorMessage = `No information found for "${targetIP}". Please check the address and try again.`;
        } else if (response.status === 429) {
          errorMessage = 'Rate limit exceeded. Please try again later.';
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message || 'API error occurred');
      }

      setIpData(data);
      toast({
        title: "Lookup Successful",
        description: domainResolved 
          ? `Information retrieved for ${input} (${targetIP})` 
          : `Information retrieved for ${input}`,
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

      {/* Header */}
      <header className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 sm:p-6 border-b border-slate-200/50 dark:border-slate-700/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm gap-4 sm:gap-0">
        <motion.div 
          className="flex items-center space-x-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="p-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg shadow-lg">
            <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 dark:from-cyan-400 dark:to-blue-400 bg-clip-text text-transparent">
              IP Intel Discover
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Find Information About An IP Address</p>
          </div>
        </motion.div>
        
        <motion.div 
          className="flex items-center space-x-3"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="flex items-center space-x-2">
            <Sun className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            <Switch
              checked={isDark}
              onCheckedChange={toggleTheme}
              className="data-[state=checked]:bg-slate-700 data-[state=unchecked]:bg-slate-300"
            />
            <Moon className="w-4 h-4 text-slate-600 dark:text-slate-400" />
          </div>
        </motion.div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-6 sm:py-12 flex-grow">
        <div className="max-w-7xl mx-auto">
          {/* Search Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg mb-6 sm:mb-8 shadow-xl">
              <CardHeader className="text-center p-4 sm:p-6">
                <CardTitle className="text-2xl sm:text-3xl font-bold mb-2">
                  <span className="bg-gradient-to-r from-cyan-600 via-blue-600 to-teal-600 dark:from-cyan-400 dark:via-blue-400 dark:to-teal-400 bg-clip-text text-transparent">
                    Network Intelligence Discovery
                  </span>
                </CardTitle>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 px-2">
                  Enter an IP address or domain to reveal comprehensive network information
                </p>
              </CardHeader>
              <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <Input
                      type="text"
                      placeholder="e.g., 8.8.8.8 or google.com"
                      value={ipInput}
                      onChange={(e) => setIpInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="pl-10 h-12 sm:h-10 text-base sm:text-sm bg-slate-50/80 dark:bg-slate-700/80 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:border-cyan-500 dark:focus:border-cyan-400"
                    />
                  </div>
                  <Button
                    onClick={lookupIP}
                    disabled={isLoading}
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 dark:from-cyan-600 dark:to-blue-700 dark:hover:from-cyan-700 dark:hover:to-blue-800 h-12 sm:h-10 px-6 sm:min-w-[120px] shadow-lg text-base sm:text-sm"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Analyzing
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4 mr-2" />
                        Lookup
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Results Section */}
          <AnimatePresence>
            {ipData && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-4 sm:space-y-6"
              >
                {/* Header Info */}
                <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg shadow-xl">
                  <CardHeader className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
                        <Info className="w-5 h-5 text-cyan-500" />
                        <span>Analysis Results</span>
                      </CardTitle>
                      <Badge variant="outline" className="border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 w-fit">
                        Active
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 pt-0">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                      <div className="space-y-2">
                        <p className="text-sm text-slate-500 dark:text-slate-400">Query Input</p>
                        <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2">
                          <p className="text-base sm:text-lg font-mono text-cyan-600 dark:text-cyan-400 break-all">{inputUsed}</p>
                          {resolvedFromDomain && (
                            <Badge variant="secondary" className="text-xs w-fit">
                              Domain
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {resolvedFromDomain ? 'Resolved IP' : 'IP Address'}
                        </p>
                        <p className="text-base sm:text-lg font-mono text-blue-600 dark:text-blue-400 break-all">{ipData.ip}</p>
                      </div>
                    </div>
                    {resolvedFromDomain && (
                      <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <p className="text-sm text-blue-700 dark:text-blue-300 break-words">
                          <Globe className="w-4 h-4 inline mr-1" />
                          Domain "{resolvedFromDomain}" successfully resolved to IP address {ipData.ip}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Detailed Information Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                  {/* Location Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                  >
                    <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl h-full">
                      <CardHeader className="pb-3 p-4 sm:p-6">
                        <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                          <MapPin className="w-5 h-5 text-emerald-500" />
                          <span>Location</span>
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
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Network Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                  >
                    <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl h-full">
                      <CardHeader className="pb-3 p-4 sm:p-6">
                        <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                          <Wifi className="w-5 h-5 text-blue-500" />
                          <span>Network</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                        <div className="space-y-1">
                          <p className="text-sm text-slate-500 dark:text-slate-400">Organization</p>
                          <p className="text-sm text-slate-900 dark:text-slate-100 break-words leading-relaxed">{ipData.org || 'N/A'}</p>
                        </div>
                        {ipData.timezone && (
                          <div className="space-y-1">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Timezone</p>
                            <p className="text-sm sm:text-base text-slate-900 dark:text-slate-100">{ipData.timezone}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Coordinates Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.3 }}
                  >
                    <Card className="bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 backdrop-blur-lg hover:bg-white/90 dark:hover:bg-slate-800/90 transition-all duration-300 shadow-lg hover:shadow-xl md:col-span-2 xl:col-span-1 h-full">
                      <CardHeader className="pb-3 p-4 sm:p-6">
                        <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
                          <Globe className="w-5 h-5 text-teal-500" />
                          <span>Coordinates</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 sm:p-6 pt-0">
                        <div className="space-y-1">
                          <p className="text-sm text-slate-500 dark:text-slate-400">Latitude/Longitude</p>
                          <p className="text-sm sm:text-base text-slate-900 dark:text-slate-100 font-mono break-all">
                            {ipData.loc ? ipData.loc : 'N/A'}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-auto border-t border-slate-200/50 dark:border-slate-700/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm p-4 sm:p-6 text-center">
        <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
          © 2025 IP Intel Discover | Created by{' '}
          <a 
            href="https://dohoudanielfavour.vercel.app" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-cyan-600 dark:text-cyan-400 font-medium hover:text-cyan-500 dark:hover:text-cyan-300 transition-colors duration-200 underline inline-flex items-center gap-1"
          >
            Daniel Favour Dohou
            <ExternalLink className="w-3 h-3" />
          </a> | 
          Built with ❤️‍🔥 using modern web technologies
        </p>
      </footer>
    </div>
  );
};

export default Index;
