import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Shield } from "lucide-react";
import { VerificationForm } from "@/components/VerificationForm";

type Tab = "inicio" | "verificacao" | "sobre";

const Index = () => {
  const [activeTab, setActiveTab] = useState<Tab>("inicio");

  return (
    <div className="min-h-screen bg-background">
      {/* Header com Hotbar */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 py-4">
            <Shield className="w-8 h-8 text-status-safe" />
            <h1 className="text-2xl font-bold">TCC Secure</h1>
          </div>
          
          {/* Hotbar Navigation */}
          <nav className="flex gap-1 -mb-px">
            <button
              onClick={() => setActiveTab("inicio")}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === "inicio"
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Início
            </button>
            <button
              onClick={() => setActiveTab("verificacao")}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === "verificacao"
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Verificação
            </button>
            <button
              onClick={() => setActiveTab("sobre")}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === "sobre"
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sobre
            </button>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {activeTab === "inicio" && (
          <div className="max-w-3xl mx-auto space-y-8">
            <Card className="p-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-4">
                  Assistente digital contra phishing para idosos e usuários inexperientes
                </h2>
              </div>

              <div className="space-y-6 text-lg leading-relaxed">
                <p>
                  <strong>TCC Secure</strong> é uma extensão para navegadores que ajuda a proteger você contra sites perigosos e tentativas de fraude online, conhecidas como "phishing".
                </p>

                <div className="bg-muted p-6 rounded-lg">
                  <h3 className="font-semibold text-xl mb-3">O que é phishing?</h3>
                  <p>
                    Phishing são golpes onde criminosos criam sites falsos que parecem verdadeiros (como bancos, lojas ou redes sociais) para roubar suas senhas e informações pessoais.
                  </p>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-xl">Como a extensão funciona?</h3>
                  
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                        1
                      </div>
                      <div>
                        <p className="font-medium">Verificação Automática</p>
                        <p className="text-muted-foreground">
                          Sempre que você visita um site, a extensão verifica automaticamente se ele é seguro.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                        2
                      </div>
                      <div>
                        <p className="font-medium">Análise Inteligente</p>
                        <p className="text-muted-foreground">
                          Utilizamos múltiplas bases de dados de segurança que conhecem milhões de sites perigosos no mundo todo.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                        3
                      </div>
                      <div>
                        <p className="font-medium">Alertas Claros</p>
                        <p className="text-muted-foreground">
                          Se detectarmos algo suspeito, você receberá um aviso imediato e fácil de entender, protegendo suas informações.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-status-safe/10 border border-status-safe/20 p-6 rounded-lg">
                  <p className="font-medium text-status-safe mb-2">✓ Proteção Contínua</p>
                  <p>
                    Você não precisa fazer nada! A extensão trabalha silenciosamente em segundo plano, 
                    protegendo você enquanto navega pela internet normalmente.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "verificacao" && (
          <div className="max-w-3xl mx-auto">
            <VerificationForm />
          </div>
        )}

        {activeTab === "sobre" && (
          <div className="max-w-3xl mx-auto">
            <Card className="p-8">
              <div className="space-y-6">
                <div className="text-center pb-6 border-b">
                  <h2 className="text-3xl font-bold mb-2">Sobre o Projeto</h2>
                  <p className="text-muted-foreground">Trabalho de Conclusão de Curso</p>
                </div>

                <div className="space-y-4 text-lg">
                  <div className="grid gap-2">
                    <div className="flex justify-between">
                      <span className="font-semibold">Instituição:</span>
                      <span>UNIVERSIDADE PAULISTA</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold">Curso:</span>
                      <span>Ciências da Computação</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold">Autor:</span>
                      <span>Luan Ladeira Victoni</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold">Tipo:</span>
                      <span>Trabalho de Conclusão de Curso</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold">Ano:</span>
                      <span>2025</span>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t">
                    <h3 className="font-semibold text-xl mb-3">Objetivo do Projeto</h3>
                    <p className="leading-relaxed">
                      Este projeto foi desenvolvido como Trabalho de Conclusão de Curso com o objetivo 
                      de criar uma ferramenta acessível e eficaz para proteger usuários inexperientes 
                      e idosos contra ataques de phishing, contribuindo para uma internet mais segura 
                      para todos.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t mt-12 py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>TCC Secure © 2025 - Desenvolvido para fins educacionais</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
