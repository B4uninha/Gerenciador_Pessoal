// ====================================================================
// G E R E N C I A D O R   D E   T A R E F A S   -   S C R I P T . J S
// ====================================================================

// Variáveis Globais e Constantes
const CHAVE_TAREFAS = 'listaDeTarefas'; // Chave para o LocalStorage
const taskForm = document.getElementById('task-form');
const taskListBody = document.getElementById('task-list').getElementsByTagName('tbody')[0];
const submitButton = document.getElementById('submit-button');
const cancelButton = document.getElementById('cancel-edit');

// Campos do Formulário
const taskIdInput = document.getElementById('task-id');
const nomeInput = document.getElementById('nome');
const descricaoInput = document.getElementById('descricao');
const vencimentoInput = document.getElementById('vencimento');
const statusInput = document.getElementById('status');
const searchInput = document.getElementById('search-input'); // Novo campo de pesquisa

// --- Funções do LocalStorage ---

/**
 * Carrega a lista de tarefas do LocalStorage.
 * @returns {Array} A lista de tarefas ou um array vazio se não houver dados.
 */
function carregarTarefas() {
    const tasksJson = localStorage.getItem(CHAVE_TAREFAS);
    return tasksJson ? JSON.parse(tasksJson) : [];
}

/**
 * Salva a lista de tarefas no LocalStorage.
 * @param {Array} tarefas - A lista de tarefas a ser salva.
 */
function salvarTarefas(tarefas) {
    localStorage.setItem(CHAVE_TAREFAS, JSON.stringify(tarefas));
}

// --- Funções de Manipulação do DOM (Read/Visualizar) ---

/**
 * Formata a data de 'YYYY-MM-DD' para 'DD/MM/YYYY'.
 * @param {string} dataString - Data no formato YYYY-MM-DD.
 * @returns {string} Data formatada.
 */
function formatarData(dataString) {
    if (!dataString) return '';
    const [year, month, day] = dataString.split('-');
    return `${day}/${month}/${year}`;
}

/**
 * Renderiza a lista de tarefas na tabela, opcionalmente com filtro.
 * @param {Array} [tarefasParaExibir] - Lista de tarefas já filtrada (para a pesquisa).
 */
function exibirTarefas(tarefasParaExibir) {
    // Usa a lista filtrada (se existir) ou carrega a lista completa
    const tarefas = tarefasParaExibir || carregarTarefas(); 
    taskListBody.innerHTML = ''; // Limpa o corpo da tabela

    if (tarefas.length === 0) {
        // Verifica se é uma pesquisa vazia ou se não há tarefas no total
        const mensagem = tarefasParaExibir ? 'Nenhuma tarefa encontrada com este termo.' : 'Nenhuma tarefa cadastrada.';
        taskListBody.innerHTML = `<tr><td colspan="4" style="text-align: center;">${mensagem}</td></tr>`;
        return;
    }

    // Ordenação (por Data de Vencimento)
    tarefas.sort((a, b) => new Date(a.vencimento) - new Date(b.vencimento));

    tarefas.forEach(tarefa => {
        const row = taskListBody.insertRow();
        // Estiliza a linha com base no Status (Desafio Opcional)
        row.className = `status-${tarefa.status.replace(/\s/g, '_')}`;

        row.insertCell().textContent = tarefa.nome;
        row.insertCell().textContent = formatarData(tarefa.vencimento);
        row.insertCell().textContent = tarefa.status;

        // Célula de Ações
        const actionsCell = row.insertCell();
        actionsCell.className = 'actions';
        
        // Botão Editar (Update/Modificar)
        const botaoEditar = document.createElement('button');
        botaoEditar.textContent = 'Editar';
        botaoEditar.className = 'edit-btn';
        botaoEditar.onclick = () => preencherFormularioEdicao(tarefa.id);
        actionsCell.appendChild(botaoEditar);

        // Botão Deletar (Delete/Remover)
        const botaoExcluir = document.createElement('button');
        botaoExcluir.textContent = 'Excluir';
        botaoExcluir.className = 'delete-btn';
        botaoExcluir.onclick = () => excluirTarefa(tarefa.id);
        actionsCell.appendChild(botaoExcluir);
    });
}

// --- Funções de CRUD (Create, Update, Delete) ---

/**
 * Adiciona uma nova tarefa à lista (Create/Cadastrar).
 * @param {object} dadosTarefa - Dados da nova tarefa.
 */
function criarTarefa(dadosTarefa) {
    const tarefas = carregarTarefas();
    // Gera um ID sequencial baseado no maior ID existente
    const novoId = tarefas.length > 0 ? Math.max(...tarefas.map(t => t.id)) + 1 : 1;
    
    const novaTarefa = {
        id: novoId,
        ...dadosTarefa
    };
    
    tarefas.push(novaTarefa);
    salvarTarefas(tarefas);
}

/**
 * Preenche o formulário com os dados da tarefa para edição.
 * @param {number} tarefaId - ID da tarefa a ser editada.
 */
function preencherFormularioEdicao(tarefaId) {
    const tarefas = carregarTarefas();
    const tarefa = tarefas.find(t => t.id === tarefaId);

    if (tarefa) {
        taskIdInput.value = tarefa.id;
        nomeInput.value = tarefa.nome;
        descricaoInput.value = tarefa.descricao;
        vencimentoInput.value = tarefa.vencimento;
        statusInput.value = tarefa.status;
        
        submitButton.textContent = 'Salvar Alterações';
        cancelButton.style.display = 'inline-block';
        
        // Rola para o topo para facilitar a edição
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

/**
 * Atualiza uma tarefa existente (Update/Editar).
 * @param {number} tarefaId - ID da tarefa a ser atualizada.
 * @param {object} novosDados - Novos dados da tarefa.
 */
function atualizarTarefa(tarefaId, novosDados) {
    let tarefas = carregarTarefas();
    const indiceTarefa = tarefas.findIndex(t => t.id === tarefaId);
    
    if (indiceTarefa !== -1) {
        tarefas[indiceTarefa] = {
            ...tarefas[indiceTarefa], 
            ...novosDados
        };
        salvarTarefas(tarefas);
    }
}

/**
 * Remove uma tarefa da lista (Delete/Deletar).
 * @param {number} tarefaId - ID da tarefa a ser deletada.
 */
function excluirTarefa(tarefaId) {
    if (confirm('Tem certeza que deseja deletar esta tarefa?')) {
        let tarefas = carregarTarefas();
        tarefas = tarefas.filter(t => t.id !== tarefaId);
        salvarTarefas(tarefas);
        exibirTarefas();
        // Garante que o campo de pesquisa seja respeitado após a exclusão
        pesquisarTarefas(); 
    }
}

/**
 * Limpa o formulário e reverte para o modo de Cadastro.
 */
function limparFormulario() {
    taskForm.reset();
    taskIdInput.value = ''; // Limpa o ID escondido
    submitButton.textContent = 'Cadastrar Tarefa';
    cancelButton.style.display = 'none';
}

// --- Função de Pesquisa (Desafio Opcional) ---

/**
 * Filtra as tarefas e renderiza o resultado (Chamada via onkeyup).
 */
function pesquisarTarefas() {
    const termoPesquisa = searchInput.value.toLowerCase();
    const todasTarefas = carregarTarefas();

    // Filtra pelo Nome ou Descrição
    const tarefasFiltradas = todasTarefas.filter(tarefa => 
        tarefa.nome.toLowerCase().includes(termoPesquisa) || 
        tarefa.descricao.toLowerCase().includes(termoPesquisa)
    );

    // Renderiza a lista filtrada. Se o termo estiver vazio, exibe todas.
    exibirTarefas(tarefasFiltradas);
}

// ====================================================================
// E V E N T O S
// ====================================================================

// 1. Manipulador de Envio do Formulário (Create/Update)
taskForm.addEventListener('submit', function(event) {
    event.preventDefault();
    
    // Validação (Desafio Opcional: Campos Obrigatórios)
    if (!nomeInput.value || !vencimentoInput.value) {
        alert('Nome da Tarefa e Data de Vencimento são obrigatórios!');
        return;
    }

    const dadosTarefa = {
        nome: nomeInput.value.trim(),
        descricao: descricaoInput.value.trim(),
        vencimento: vencimentoInput.value,
        status: statusInput.value
    };

    if (taskIdInput.value) {
        // Edição (Update)
        atualizarTarefa(parseInt(taskIdInput.value), dadosTarefa);
    } else {
        // Cadastro (Create)
        criarTarefa(dadosTarefa);
    }

    limparFormulario();
    // Atualiza a lista exibida, respeitando qualquer termo de pesquisa ativo
    pesquisarTarefas(); 
});

// 2. Evento para o botão Cancelar Edição
cancelButton.addEventListener('click', limparFormulario);

// 3. Evento de Pesquisa em tempo real (onkeyup)
// O evento está sendo chamado diretamente no HTML, mas para garantir
// que o input esteja sendo monitorado, faremos via JS também:
searchInput.addEventListener('input', pesquisarTarefas);


// 4. Inicialização: Carrega as tarefas ao carregar a página
document.addEventListener('DOMContentLoaded', exibirTarefas);