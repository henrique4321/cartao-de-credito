let conta = null;
let movimentacoes = [];
let ultimaDataDeposito = null;

/* Relógio */
function atualizarRelogio() {
  const agora = new Date();
  const data = agora.toLocaleDateString('pt-BR');
  const hora = agora.toLocaleTimeString('pt-BR', { hour12: false });
  document.getElementById("relogio").textContent = `${data} ${hora}`;
}
setInterval(atualizarRelogio, 1000);
window.onload = atualizarRelogio;

function obterDataHoraAtual() {
  const agora = new Date();
  const data = agora.toLocaleDateString('pt-BR');
  const hora = agora.toLocaleTimeString('pt-BR', { hour12: false });
  return `[${data} ${hora}]`;
}

/* Abrir conta */
function abrirConta() {
  const nome = document.getElementById("nome").value.trim();
  const tipo = document.getElementById("tipoConta").value;

  if (nome === "") {
    alert("Por favor, informe o nome do cliente!");
    return;
  }

  if (tipo === "credito") {
    conta = {
      nomeCliente: nome,
      tipoConta: tipo,
      limite: 2000,
      limiteDisponivel: 2000,
      saldoDevedor: 0,
      vencimento: new Date(new Date().setDate(new Date().getDate() + 30)),
      ativa: true
    };

    document.getElementById("resConta").innerHTML =
      `💳 Cartão de Crédito criado com sucesso para <strong>${nome}</strong>!<br>
      Limite inicial: <strong>R$ 2.000,00</strong>.`;

    movimentacoes = [];
    movimentacoes.push(`${obterDataHoraAtual()} Cartão de crédito criado para ${nome}, limite inicial R$ 2.000,00`);

    habilitarOperacoesCredito(true);
  } else {
    conta = {
      nomeCliente: nome,
      tipoConta: tipo,
      saldo: 0,
      ativa: true
    };

    movimentacoes = [];
    movimentacoes.push(`${obterDataHoraAtual()} Abertura de conta ${tipo} feita por ${nome}`);

    if (tipo === "poupanca") {
      movimentacoes.push(`${obterDataHoraAtual()} CONTA POUPANÇA: Direito a juros de 0,5% ao mês!`);
    }

    document.getElementById("resConta").innerHTML =
      `✅ Conta <strong>${tipo}</strong> criada com sucesso para <strong>${nome}</strong>.`;

    habilitarOperacoes(true);
  }

  document.getElementById("nome").disabled = true;
  document.getElementById("tipoConta").disabled = true;
  document.getElementById("btnAbrir").disabled = true;
}

/* Habilitar operações */
function habilitarOperacoes(estado) {
  document.getElementById("btnDepositar").disabled = !estado;
  document.getElementById("btnSacar").disabled = !estado;
  document.getElementById("btnSaldo").disabled = !estado;
  document.getElementById("btnMov").disabled = !estado;
  document.getElementById("btnEncerrar").disabled = !estado;
  document.getElementById("btnCompra").disabled = true;
  document.getElementById("btnPagar").disabled = true;
}

function habilitarOperacoesCredito(estado) {
  document.getElementById("btnDepositar").disabled = true;
  document.getElementById("btnSacar").disabled = true;
  document.getElementById("btnSaldo").disabled = !estado;
  document.getElementById("btnMov").disabled = !estado;
  document.getElementById("btnEncerrar").disabled = !estado;
  document.getElementById("btnCompra").disabled = !estado;
  document.getElementById("btnPagar").disabled = !estado;
}

/* Depósito */
function depositar() {
  if (!contaAtiva()) return;

  const valor = parseFloat(prompt("Digite o valor do depósito:"));
  if (isNaN(valor) || valor <= 0) {
    alert("Valor inválido!");
    return;
  }

  const juros = valor * 0.005;
  if (confirm(`Se o valor permanecer por 30 dias, você ganhará R$ ${juros.toFixed(2)} de juros. Deseja confirmar o depósito?`)) {
    conta.saldo += valor;
    ultimaDataDeposito = new Date();
    movimentacoes.push(`${obterDataHoraAtual()} ${conta.nomeCliente} depositou R$ ${valor.toFixed(2)}`);
    document.getElementById("resOperacoes").innerHTML =
      `💰 Depósito realizado! Saldo atual: <strong>R$ ${conta.saldo.toFixed(2)}</strong>`;
  } else {
    document.getElementById("resOperacoes").innerHTML =
      `<span style="color:red;">Depósito cancelado pelo usuário.</span>`;
  }
}

/* Saque */
function sacar() {
  if (!contaAtiva()) return;

  const valor = parseFloat(prompt("Digite o valor do saque:"));
  if (isNaN(valor) || valor <= 0) {
    alert("Valor inválido!");
    return;
  }

  if (valor > conta.saldo) {
    alert("Saldo insuficiente!");
    return;
  }

  if (ultimaDataDeposito) {
    const hoje = new Date();
    const dias = Math.floor((hoje - ultimaDataDeposito) / (1000 * 60 * 60 * 24));

    if (dias >= 30) {
      const juros = conta.saldo * 0.005;
      conta.saldo += juros;
      movimentacoes.push(`${obterDataHoraAtual()} Juros de R$ ${juros.toFixed(2)} aplicados após 30 dias.`);
      document.getElementById("resOperacoes").innerHTML =
        `<span style="color:green; font-weight:bold;">🎉 Parabéns! Você recebeu R$ ${juros.toFixed(2)} em juros! Novo saldo: R$ ${conta.saldo.toFixed(2)}</span>`;
    } else {
      const confirmar = confirm(`Você está sacando antes de 30 dias e perderá os juros. Deseja continuar?`);
      if (!confirmar) {
        document.getElementById("resOperacoes").innerHTML =
          `<span style="color:red;">❌ Saque cancelado. Aguardar os 30 dias para receber juros.</span>`;
        return;
      }
    }
  }

  conta.saldo -= valor;
  movimentacoes.push(`${obterDataHoraAtual()} ${conta.nomeCliente} sacou R$ ${valor.toFixed(2)}`);
  document.getElementById("resOperacoes").innerHTML =
    `💸 Saque realizado! Saldo atual: <strong>R$ ${conta.saldo.toFixed(2)}</strong>`;
}

/* Cartão de Crédito - Compra */
function fazerCompra() {
  if (!contaAtiva()) return;

  const valor = parseFloat(prompt("Digite o valor da compra:"));
  if (isNaN(valor) || valor <= 0) return alert("Valor inválido!");

  if (valor > conta.limiteDisponivel) {
    alert("Limite insuficiente!");
    return;
  }

  conta.limiteDisponivel -= valor;
  conta.saldoDevedor += valor;
  movimentacoes.push(`${obterDataHoraAtual()} Compra realizada no valor de R$ ${valor.toFixed(2)}.`);
  document.getElementById("resOperacoes").innerHTML =
    `🛒 Compra aprovada! Limite disponível: <strong>R$ ${conta.limiteDisponivel.toFixed(2)}</strong>`;
}

/* Pagamento de Fatura */
function pagarFatura() {
  if (!contaAtiva()) return;

  if (conta.saldoDevedor === 0) {
    alert("Nenhuma fatura pendente.");
    return;
  }

  const valor = parseFloat(prompt(`Valor da fatura: R$ ${conta.saldoDevedor.toFixed(2)}. Digite o valor que deseja pagar:`));
  if (isNaN(valor) || valor <= 0) return alert("Valor inválido!");

  if (valor >= conta.saldoDevedor) {
    conta.saldoDevedor = 0;
    conta.limiteDisponivel = conta.limite;
    movimentacoes.push(`${obterDataHoraAtual()} Fatura paga integralmente.`);
    alert("Fatura quitada com sucesso!");
  } else {
    conta.saldoDevedor -= valor;
    conta.limiteDisponivel += valor;
    movimentacoes.push(`${obterDataHoraAtual()} Pagamento parcial da fatura: R$ ${valor.toFixed(2)}.`);
  }

  document.getElementById("resOperacoes").innerHTML =
    `💳 Fatura atualizada! Saldo devedor: R$ ${conta.saldoDevedor.toFixed(2)} | Limite disponível: R$ ${conta.limiteDisponivel.toFixed(2)}`;
}

/* Ver saldo / limite / fatura */
function verSaldo() {
  if (!contaAtiva()) return;

  if (conta.tipoConta === "credito") {
    const hoje = new Date();
    const diasRestantes = Math.ceil((conta.vencimento - hoje) / (1000 * 60 * 60 * 24));

    if (diasRestantes <= 0 && conta.saldoDevedor > 0) {
      const juros = conta.saldoDevedor * 0.02;
      conta.saldoDevedor += juros;
      movimentacoes.push(`${obterDataHoraAtual()} Juros rotativos de R$ ${juros.toFixed(2)} aplicados.`);
      alert(`⚠️ Juros rotativos de 2% aplicados! Nova fatura: R$ ${conta.saldoDevedor.toFixed(2)}`);
      conta.vencimento = new Date(new Date().setDate(new Date().getDate() + 30));
    }

    document.getElementById("resOperacoes").innerHTML =
      `💳 Limite disponível: <strong>R$ ${conta.limiteDisponivel.toFixed(2)}</strong><br>
       Saldo devedor: <strong>R$ ${conta.saldoDevedor.toFixed(2)}</strong><br>
       Vencimento da fatura: <strong>${conta.vencimento.toLocaleDateString('pt-BR')}</strong>`;
  } else {
    document.getElementById("resOperacoes").innerHTML =
      `Saldo atual: <strong>R$ ${conta.saldo.toFixed(2)}</strong>`;
  }
}

/* Listar movimentações */
function listarMovimentos() {
  if (!contaAtiva()) return;

  const lista = movimentacoes.join("<br>");
  document.getElementById("resOperacoes").innerHTML =
    `<strong>📜 Movimentações:</strong><br>${lista}`;
}

/* Encerrar conta */
function encerrarConta() {
  if (!contaAtiva()) return;
  const confirma = confirm("Tem certeza que deseja encerrar a conta?");
  if (confirma) {
    movimentacoes.push(`${obterDataHoraAtual()} Conta de ${conta.nomeCliente} foi encerrada`);
    conta.ativa = false;
    document.getElementById("resOperacoes").innerHTML =
      `⚠️ Conta encerrada com sucesso!`;
    document.getElementById("nome").value = "";
    document.getElementById("tipoConta").value = "corrente";
    document.getElementById("nome").disabled = false;
    document.getElementById("tipoConta").disabled = false;
    document.getElementById("btnAbrir").disabled = false;
    habilitarOperacoes(false);
    conta = null;
    movimentacoes = [];
    document.getElementById("resConta").innerHTML = "";
  }
}

/* Verifica conta ativa */
function contaAtiva() {
  if (!conta || !conta.ativa) {
    alert("Nenhuma conta ativa! Abra uma nova conta primeiro.");
    return false;
  }
  return true;
}
