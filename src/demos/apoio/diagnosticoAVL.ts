import { comSinal } from "./desenho";
import { NoDeContato } from "./contatos";

const FATOR_MAXIMO = 1;

export function nosDesbalanceados(no: NoDeContato | null): NoDeContato[] {
    if (no === null) {
        return [];
    }
    const esteNo = Math.abs(no.balanceFactor()) > FATOR_MAXIMO ? [no] : [];
    return [...nosDesbalanceados(no.left), ...nosDesbalanceados(no.right), ...esteNo];
}

export function explicarRotacao(pivo: NoDeContato): string {
    const fator = pivo.balanceFactor();
    const pesadoAEsquerda = fator > FATOR_MAXIMO;
    const filho = (pesadoAEsquerda ? pivo.left : pivo.right)!;
    const fatorDoFilho = filho.balanceFactor();
    const numeroDoPivo = pivo.element.numero;
    const numeroDoFilho = filho.element.numero;

    const fatores = `FB(${numeroDoPivo}) = ${comSinal(fator)}, FB(${numeroDoFilho}) = ${comSinal(fatorDoFilho)}`;
    return `${fatores}: ${nomearRotacao(pesadoAEsquerda, fatorDoFilho, numeroDoPivo, numeroDoFilho)}`;
}

function nomearRotacao(pesadoAEsquerda: boolean, fatorDoFilho: number, pivo: number, filho: number): string {
    if (pesadoAEsquerda && fatorDoFilho < 0) {
        return `Esquerda-Direita -> rotateLeftRight(${pivo}) = rotateLeft(${filho}) + rotateRight(${pivo})`;
    }
    if (pesadoAEsquerda) {
        return `Esquerda-Esquerda -> rotateRight(${pivo})`;
    }
    if (fatorDoFilho > 0) {
        return `Direita-Esquerda -> rotateRightLeft(${pivo}) = rotateRight(${filho}) + rotateLeft(${pivo})`;
    }
    return `Direita-Direita -> rotateLeft(${pivo})`;
}
