import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type CheckType = "url" | "email";

interface VerificationResult {
  veredito: "Alerta Vermelho" | "Alerta Amarelo" | "Segurança OK";
  justificativa: string;
  detalhes: {
    VirusTotal?: any;
    SafeBrowsing?: any;
    Spamhaus?: any;
    AbstractAPI?: any;
    Verifalia?: any;
    EmailListVerify?: any;
  };
}

export const VerificationForm = () => {
  const [checkType, setCheckType] = useState<CheckType>("url");
  const [url, setUrl] = useState("");
  const [emailRecipients, setEmailRecipients] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const { toast } = useToast();

  const validateURL = (urlString: string): boolean => {
    try {
      const urlObj = new URL(urlString);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validação de entrada
    if (checkType === 'url') {
      if (!url.trim()) {
        toast({
          title: 'URL obrigatória',
          description: 'Por favor, insira uma URL para verificar.',
          variant: 'destructive',
        });
        return;
      }
      if (!validateURL(url)) {
        toast({
          title: 'URL inválida',
          description: 'Por favor, insira uma URL válida (ex: https://exemplo.com)',
          variant: 'destructive',
        });
        return;
      }
    } else {
      if (!emailRecipients.trim()) {
        toast({
          title: 'E-mail obrigatório',
          description: 'Por favor, insira pelo menos um e-mail para verificar.',
          variant: 'destructive',
        });
        return;
      }
      const emails = emailRecipients.split(',').map(e => e.trim()).filter(e => e);
      const invalidEmails = emails.filter(email => !validateEmail(email));
      if (invalidEmails.length > 0) {
        toast({
          title: 'E-mail(s) inválido(s)',
          description: `Por favor, verifique: ${invalidEmails.join(', ')}`,
          variant: 'destructive',
        });
        return;
      }
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("http://localhost:3000/api/check/aggregate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          checkType === "url"
            ? { url }
            : {
                recipients: emailRecipients
                  .split(",")
                  .map((e) => e.trim())
                  .filter(Boolean),
              }
        ),
      });

      const data = await response.json();
      setResult(data);

      toast({
        title: "Verificação concluída",
        description: data.justificativa,
      });
    } catch (error) {
      toast({
        title: "Erro na verificação",
        description: "Não foi possível conectar ao servidor",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = () => {
    if (!result) return null;
    
    switch (result.veredito) {
      case "Segurança OK":
        return <CheckCircle className="w-8 h-8 text-status-safe" />;
      case "Alerta Amarelo":
        return <AlertTriangle className="w-8 h-8 text-status-warning" />;
      case "Alerta Vermelho":
        return <Shield className="w-8 h-8 text-status-danger" />;
    }
  };

  const getStatusColor = () => {
    if (!result) return "";
    
    switch (result.veredito) {
      case "Segurança OK":
        return "border-status-safe bg-status-safe/10";
      case "Alerta Amarelo":
        return "border-status-warning bg-status-warning/10";
      case "Alerta Vermelho":
        return "border-status-danger bg-status-danger/10";
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-6">Verificação Manual de Segurança</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="checkType">Tipo de verificação</Label>
            <select
              id="checkType"
              value={checkType}
              onChange={(e) => setCheckType(e.target.value as CheckType)}
              className="w-full p-2 border rounded-md bg-background"
            >
              <option value="url">Verificar URL/Site</option>
              <option value="email">Verificar Destinatários de E-mail</option>
            </select>
          </div>

          {checkType === "url" ? (
            <div className="space-y-2">
              <Label htmlFor="url">URL para verificar</Label>
              <Input
                id="url"
                type="text"
                placeholder="https://exemplo.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
              <p className="text-sm text-muted-foreground">
                Cole aqui o link do site que deseja verificar
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="emailRecipients">Endereços de E-mail</Label>
              <Input
                id="emailRecipients"
                type="text"
                placeholder="email1@exemplo.com, email2@exemplo.com"
                value={emailRecipients}
                onChange={(e) => setEmailRecipients(e.target.value)}
                required
              />
              <p className="text-sm text-muted-foreground">
                Separe múltiplos endereços de e-mail com vírgulas
              </p>
            </div>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Verificando...
              </>
            ) : (
              "Verificar Segurança"
            )}
          </Button>
        </form>
      </Card>

      {result && (
        <Card className={`p-6 border-2 ${getStatusColor()}`}>
          <div className="flex items-start gap-4 mb-4">
            {getStatusIcon()}
            <div className="flex-1">
              <h3 className="text-2xl font-bold mb-2">{result.veredito}</h3>
              <p className="text-lg">{result.justificativa}</p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <h4 className="font-semibold text-lg">Detalhes da Verificação:</h4>
            
            {result.detalhes.VirusTotal && (
              <Alert>
                <AlertDescription>
                  <strong>VirusTotal:</strong>{" "}
                  {result.detalhes.VirusTotal.status === "ok"
                    ? result.detalhes.VirusTotal.data?.positives > 0
                      ? `⚠ ${result.detalhes.VirusTotal.data.positives} engines detectaram ameaça`
                      : `✓ Nenhuma ameaça detectada`
                    : result.detalhes.VirusTotal.data?.message || "Erro ao verificar"}
                </AlertDescription>
              </Alert>
            )}

            {result.detalhes.SafeBrowsing && (
              <Alert>
                <AlertDescription>
                  <strong>Google Safe Browsing:</strong>{" "}
                  {result.detalhes.SafeBrowsing.status === "ok"
                    ? result.detalhes.SafeBrowsing.data?.threat_detected
                      ? `⚠ Ameaça detectada: ${result.detalhes.SafeBrowsing.data.threat_type}`
                      : "✓ Nenhuma ameaça detectada"
                    : result.detalhes.SafeBrowsing.data?.message || "Erro ao verificar"}
                </AlertDescription>
              </Alert>
            )}

            {result.detalhes.Spamhaus && (
              <Alert>
                <AlertDescription>
                  <strong>Spamhaus:</strong>{" "}
                  {result.detalhes.Spamhaus.status === "ok"
                    ? result.detalhes.Spamhaus.data?.listed
                      ? `⚠ Domínio listado em ${result.detalhes.Spamhaus.data.list_name || "blacklist"}`
                      : "✓ Domínio não está em lista negra"
                    : result.detalhes.Spamhaus.data?.message || "Erro ao verificar"}
                </AlertDescription>
              </Alert>
            )}

            {['AbstractAPI', 'Verifalia', 'EmailListVerify'].map((apiName) => {
              const apiData = result.detalhes[apiName];
              if (!apiData || apiData.status !== 'ok' || !apiData.data?.emails?.length) return null;

              return (
                <div key={apiName} className="space-y-2 border-l-2 border-primary/30 pl-4">
                  <h4 className="font-semibold text-primary flex items-center gap-2">
                    {apiName}
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      apiData.status === 'ok' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {apiData.status === 'ok' ? 'Ativa' : 'Erro'}
                    </span>
                  </h4>
                  {apiData.data.emails.map((email: any, idx: number) => {
                    const safetyColor = 
                      email.safetyLevel === 'green' ? 'text-green-600' :
                      email.safetyLevel === 'red' ? 'text-red-600' :
                      'text-yellow-600';
                    
                    const safetybadge = 
                      email.safetyLevel === 'green' ? '✓ Seguro' :
                      email.safetyLevel === 'red' ? '✗ Perigoso' :
                      '⚠ Atenção';

                    return (
                      <div key={idx} className="bg-muted/50 rounded-lg p-3 space-y-2 text-sm">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-medium">E-mail: </span>
                            <span className="text-muted-foreground">{email.email}</span>
                          </div>
                          <span className={`font-semibold ${safetyColor}`}>
                            {safetybadge}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="font-medium">Existe: </span>
                            <span className={email.exists ? 'text-green-600' : 'text-red-600'}>
                              {email.exists ? '✓ Sim' : '✗ Não'}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium">Domínio: </span>
                            <span className="text-muted-foreground">{email.domain}</span>
                          </div>
                        </div>

                        <div>
                          <span className="font-medium">Status: </span>
                          <span className="text-muted-foreground">{email.safetyText}</span>
                        </div>

                        {email.hasInternationalDomain && (
                          <div className="bg-red-100 text-red-800 text-xs p-2 rounded">
                            ⚠️ Domínio internacional suspeito (possível phishing)
                          </div>
                        )}

                        {email.details && (
                          <details className="text-xs">
                            <summary className="cursor-pointer font-medium text-muted-foreground hover:text-foreground">
                              Ver detalhes técnicos
                            </summary>
                            <div className="mt-2 pl-4 space-y-1">
                              {Object.entries(email.details).map(([key, value]) => (
                                <div key={key} className="flex justify-between">
                                  <span className="text-muted-foreground">{key}:</span>
                                  <span className="font-mono">
                                    {typeof value === 'boolean' ? (value ? 'Sim' : 'Não') : 
                                     typeof value === 'number' ? (value * 100).toFixed(0) + '%' : 
                                     String(value)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </details>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
};
