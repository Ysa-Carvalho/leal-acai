import { formatarPreco } from "./carrinho";

function formatarCep(cep) {
  return `${cep.slice(0, 5)}-${cep.slice(5)}`;
}

// Monta o texto do pedido a partir da "foto" salva (nomes e preços da hora)
export function montarMensagem(pedido) {
  const { cliente } = pedido;
  const linhas = [];

  linhas.push(`*Novo pedido #${pedido.id}*`);
  linhas.push("");
  linhas.push(`Cliente: ${cliente.nome}`);
  linhas.push(`WhatsApp: ${cliente.whatsapp}`);
  linhas.push("");
  linhas.push("*Endereço de entrega*");
  linhas.push(`${cliente.rua}, ${cliente.numero}`);
  if (cliente.complemento) {
    linhas.push(`Complemento: ${cliente.complemento}`);
  }
  linhas.push(`Bairro: ${cliente.bairro}`);
  linhas.push(`CEP: ${formatarCep(cliente.cep)}`);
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
    if (item.colherDescartavel === "sim") {
      linhas.push("   Colher descartável: sim");
    }
    if (item.observacao) {
      linhas.push(`   Obs: ${item.observacao}`);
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
