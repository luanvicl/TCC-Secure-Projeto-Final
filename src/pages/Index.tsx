import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Download, FileText, CheckCircle2, AlertTriangle } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <Shield className="w-10 h-10 text-status-safe" />
            <div>
              <h1 className="text-3xl font-bold">TCC Secure</h1>
              <p className="text-muted-foreground">Sistema de Detecção de Phishing</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Status do Backend */}
        <Card className="p-6 mb-8">
          <div className="flex items-center gap-4">
            <CheckCircle2 className="w-8 h-8 text-status-safe" />
            <div>
              <h2 className="text-xl font-semibold">Backend Online</h2>
              <p className="text-muted-foreground">Servidor rodando em http://localhost:3000</p>
            </div>
          </div>
        </Card>

        {/* Grid de Funcionalidades */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="p-6">
            <Download className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Baixar Extensão</h3>
            <p className="text-muted-foreground mb-4">
              Gere o arquivo .zip da extensão para instalação no navegador.
            </p>
            <Button>
              <Download className="w-4 h-4 mr-2" />
              Gerar .zip
            </Button>
          </Card>

          <Card className="p-6">
            <FileText className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Documentação</h3>
            <p className="text-muted-foreground mb-4">
              Acesse a documentação completa do projeto.
            </p>
            <Button variant="outline">
              <FileText className="w-4 h-4 mr-2" />
              Ver Docs
            </Button>
          </Card>
        </div>

        {/* Instruções de Instalação */}
        <Card className="p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Como Instalar a Extensão</h2>
          <ol className="space-y-3 text-muted-foreground">
            <li className="flex gap-3">
              <span className="font-semibold text-foreground">1.</span>
              Abra Chrome/Edge e acesse chrome://extensions/
            </li>
            <li className="flex gap-3">
              <span className="font-semibold text-foreground">2.</span>
              Ative "Modo do desenvolvedor" no canto superior direito
            </li>
            <li className="flex gap-3">
              <span className="font-semibold text-foreground">3.</span>
              Clique em "Carregar sem compactação"
            </li>
            <li className="flex gap-3">
              <span className="font-semibold text-foreground">4.</span>
              Selecione a pasta extension/ do projeto
            </li>
          </ol>
        </Card>

        {/* Sobre o Projeto */}
        <Card className="p-6 bg-gradient-primary text-primary-foreground">
          <h2 className="text-xl font-semibold mb-3">Sobre o Projeto</h2>
          <div className="space-y-2">
            <p><strong>Trabalho de Conclusão de Curso</strong> - 2025</p>
            <p><strong>Autor:</strong> Luan Ladeira Victoni</p>
            <p><strong>Curso:</strong> Ciências da Computação</p>
            <p><strong>Instituição:</strong> UNIP (Universidade Paulista)</p>
          </div>
        </Card>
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
