import { executarDemoAVL } from "./demos/demoAVL";
import { executarDemoDesempenho } from "./demos/demoDesempenho";
import { executarDemoFuncionamento } from "./demos/demoFuncionamento";
import { executarDemoUtilidade } from "./demos/demoUtilidade";

type DemoHandler = () => void | Promise<void>;

const DEMOS: Record<string, DemoHandler> = {
    avl: executarDemoAVL,
    funcionamento: executarDemoFuncionamento,
    utilidade: executarDemoUtilidade,
    desempenho: executarDemoDesempenho,
};

async function main(): Promise<void> {
    const nomeDemo = process.argv[2]?.toLowerCase();

    if (!nomeDemo) {
        exibirAjuda();
        return;
    }

    if (nomeDemo === "todas") {
        for (const executar of Object.values(DEMOS)) {
            await executar();
        }
        return;
    }

    const executar = DEMOS[nomeDemo];
    if (!executar) {
        console.error(`Demonstração desconhecida: "${nomeDemo}".\n`);
        exibirAjuda();
        process.exitCode = 1;
        return;
    }

    await executar();
}

function exibirAjuda(): void {
    const opcoes = [...Object.keys(DEMOS), "todas"].join(" | ");
    console.log("Uso: npm run demo:<nome>  (ou: npm run demo -- <nome>)");
    console.log(`Opções disponíveis: ${opcoes}`);
}

main();