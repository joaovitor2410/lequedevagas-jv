"use client";

import { useActionState } from "react";
import BotaoDeEnviar from "@/components/BotaoDeEnviar";
import Campo from "@/components/ui/Campo";
import AreaDeTexto from "@/components/ui/AreaDeTexto";
import { ESTADO_INICIAL } from "@/lib/tipos";
import type { Empresa, Estado } from "@/lib/tipos";

export default function FormularioDaEmpresa({ empresa, acao }: {
  empresa: Empresa;
  acao: (estadoAnterior: Estado, dados: FormData) => Promise<Estado>;
}) {
  const [estado, acaoDoForm, pendente] = useActionState(acao, ESTADO_INICIAL);
  const { valores, erros } = estado;

  return (
    <form key={JSON.stringify(valores)} action={acaoDoForm} aria-busy={pendente} className="grid max-w-xl gap-4" noValidate>
      {/* O ?? garante que o primeiro carregamento mostre o valor atual, e
          uma recusa devolva o que a pessoa tinha acabado de digitar. O slug
          não aparece: ele não é editável. */}
      <Campo rotulo="Nome" name="nome" defaultValue={valores.nome ?? empresa.nome} erro={erros.nome} />
      <AreaDeTexto
        rotulo="Sobre"
        name="sobre"
        defaultValue={valores.sobre ?? empresa.sobre}
        erro={erros.sobre}
      />
      <Campo
        rotulo="Site"
        name="site"
        type="url"
        defaultValue={valores.site ?? empresa.site}
        erro={erros.site}
      />
      <div>
        <BotaoDeEnviar enviando="Salvando…">Salvar</BotaoDeEnviar>
      </div>
      {/* O recado geral. Salvou: verde e role="status" — quem não está
          olhando a tela precisa saber que salvou. Recusou: vermelho. */}
      {estado.mensagem && (
        <p role="status" className={`m-0 text-sm ${estado.ok ? "text-sucesso" : "text-erro"}`}>
          {estado.mensagem}
        </p>
      )}
    </form>
  );
}
