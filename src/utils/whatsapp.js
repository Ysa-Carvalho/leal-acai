import { formatarPreco } from "./carrinho";

function formatarCep(cep) {
  return `${cep.slice(0, 5)}-${cep.slice(5)}`;
}

// Monta o texto do pedido a partir da "foto" salva (nomes e preços da hora)
export function montarMensagem(pedido) {
  const linhas = [];

  linhas.push(`*Novo pedido #${pedido.id}*`);
  linhas.push("");
  linhas.push(`Cliente: ${pedido.cliente.nome}`);
  linhas.push(`WhatsApp: ${pedido.cliente.whatsapp}`);
  linhas.push(`CEP: ${formatarCep(pedido.cliente.cep)}`);
  linhas.push("");
  linhas.push("*Itens*");

  pedido.itens.forEach((item) => {
    const subtotal = item.precoUnitario * item.quantidade;
    linhas.push(
      `${item.quantidade}x ${item.nomeProduto} ${item.nomeTamanho} (${formatarPreco(subtotal)})`,
    );
    if (item.escolhas.length > 0) {
      linhas.push(`   ${item.escolhas.join(", ")}`);
    }
  });

  linhas.push("");
  linhas.push(`*Total: ${formatarPreco(pedido.total)}*`);

  return linhas.join("\n");
}

export function montarLinkWhatsapp(numero, mensagem) {
  const somenteNumeros = numero.replace(/\D/g, "");
  return `https://wa.me/${somenteNumeros}?text=${encodeURIComponent(mensagem)}`;
}
