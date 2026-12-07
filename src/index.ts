/// <reference types="node" />

import { executarDemoAVL } from "./demos/demoAVL";
import { executarDemoDesempenho } from "./demos/demoDesempenho";
import { executarDemoFuncionamentoLento } from "./demos/demoFuncionamentoLento";
import { executarDemoUtilidade } from "./demos/demoUtilidade";

async function main(): Promise<void> {
    executarDemoAVL();
    executarDemoFuncionamentoLento();
    executarDemoUtilidade();
    await executarDemoDesempenho();
}

main();
