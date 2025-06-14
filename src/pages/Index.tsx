
import React, { useState } from 'react';
import { Search, MapPin, Globe, Building, Wifi, Info, Sun, Moon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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

const Index = () => {
  const [ipInput, setIpInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [ipData, setIpData] = useState<IPData | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [inputUsed, setInputUsed] = useState('');
  const { toast } = useToast();

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const validateIP = (ip: string) => {
    const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
    const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
    return ipv4Regex.test(ip) || ipv6Regex.test(ip) || ip.trim().length > 0;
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

    try {
      const response = await fetch(`https://ipinfo.io/${input}/json`);
      
      if (!response.ok) {
        let errorMessage = 'Failed to fetch data. Please try again.';
        if (response.status === 404) {
          errorMessage = `No information found for "${input}". Please check the address and try again.`;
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
        description: `Information retrieved for ${input}`,
      });
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Lookup Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive",
      });
      setIpData(null);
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
    <div className={`min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white transition-all duration-300 ${isDark ? 'dark' : ''}`}>
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 flex justify-between items-center p-6 border-b border-white/10 backdrop-blur-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-lg">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              IP Intel Discover
            </h1>
            <p className="text-sm text-gray-400">Advanced IP Address Intelligence</p>
          </div>
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          className="text-white hover:bg-white/10"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span className="ml-2">{isDark ? 'Light' : 'Dark'}</span>
        </Button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Search Section */}
          <Card className="bg-white/5 border-white/10 backdrop-blur-lg mb-8">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-bold mb-2">
                <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Discover IP Intelligence
                </span>
              </CardTitle>
              <p className="text-gray-300">
                Enter an IP address or domain name to reveal comprehensive network information
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="e.g., 8.8.8.8 or google.com"
                    value={ipInput}
                    onChange={(e) => setIpInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder-gray-400 focus:border-cyan-400"
                  />
                </div>
                <Button
                  onClick={lookupIP}
                  disabled={isLoading}
                  className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 min-w-[120px]"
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

          {/* Results Section */}
          {ipData && (
            <div className="space-y-6 animate-in fade-in-50 duration-500">
              {/* Header Info */}
              <Card className="bg-white/5 border-white/10 backdrop-blur-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <Info className="w-5 h-5 text-cyan-400" />
                      <span>Analysis Results</span>
                    </CardTitle>
                    <Badge variant="outline" className="border-green-400 text-green-400">
                      Active
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-400">Query Input</p>
                      <p className="text-lg font-mono text-cyan-400">{inputUsed}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Resolved IP</p>
                      <p className="text-lg font-mono text-purple-400">{ipData.ip}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Detailed Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Location Card */}
                <Card className="bg-white/5 border-white/10 backdrop-blur-lg hover:bg-white/10 transition-all duration-300">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center space-x-2 text-lg">
                      <MapPin className="w-5 h-5 text-green-400" />
                      <span>Location</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-400">City</p>
                      <p className="text-white">{ipData.city || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Region</p>
                      <p className="text-white">{ipData.region || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Country</p>
                      <p className="text-white">{ipData.country || 'N/A'}</p>
                    </div>
                    {ipData.postal && (
                      <div>
                        <p className="text-sm text-gray-400">Postal Code</p>
                        <p className="text-white">{ipData.postal}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Network Card */}
                <Card className="bg-white/5 border-white/10 backdrop-blur-lg hover:bg-white/10 transition-all duration-300">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center space-x-2 text-lg">
                      <Wifi className="w-5 h-5 text-blue-400" />
                      <span>Network</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-400">Organization</p>
                      <p className="text-white text-sm">{ipData.org || 'N/A'}</p>
                    </div>
                    {ipData.timezone && (
                      <div>
                        <p className="text-sm text-gray-400">Timezone</p>
                        <p className="text-white">{ipData.timezone}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Coordinates Card */}
                <Card className="bg-white/5 border-white/10 backdrop-blur-lg hover:bg-white/10 transition-all duration-300 md:col-span-2 lg:col-span-1">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center space-x-2 text-lg">
                      <Globe className="w-5 h-5 text-purple-400" />
                      <span>Coordinates</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div>
                      <p className="text-sm text-gray-400">Latitude/Longitude</p>
                      <p className="text-white font-mono">
                        {ipData.loc ? ipData.loc : 'N/A'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-auto border-t border-white/10 bg-black/20 backdrop-blur-sm p-6 text-center">
        <p className="text-gray-400 text-sm">
          © 2025 IP Intel Discover | Created by{' '}
          <span className="text-cyan-400">Daniel Favour Dohou</span> | 
          Built with ❤️‍🔥 using modern web technologies
        </p>
      </footer>
    </div>
  );
};

export default Index;
