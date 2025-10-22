const ajoc_historicalData = [
    { year: 2013, quantity: 45, value: 41000 },
    { year: 2014, quantity: 45, value: 68000 },
    { year: 2015, quantity: 65, value: 98000 },
    { year: 2016, quantity: 75, value: 94000 },
    { year: 2017, quantity: 80, value: 120000 },
    { year: 2018, quantity: 200, value: 250000 },
    { year: 2019, quantity: 200, value: 280000 },
    { year: 2020, quantity: 220, value: 341000 },
    { year: 2021, quantity: 260, value: 511000 },
    { year: 2022, quantity: 300, value: 816000 },
    { year: 2023, quantity: 400, value: 806000 },
    { year: 2024, quantity: 500, value: 1225000 }
];

const ajoc_regressionTypeSelect = document.getElementById('ajoc_regressionType');
const ajoc_polynomialOptionsDiv = document.getElementById('ajoc_polynomialOptions');
const ajoc_polynomialComplexitySelect = document.getElementById('ajoc_polynomialComplexity');
const ajoc_polynomialDegreeSelect = document.getElementById('ajoc_polynomialDegree');
const ajoc_predictionYearInput = document.getElementById('ajoc_predictionYear');
const ajoc_quantityOptionsDiv = document.getElementById('ajoc_quantityOptions');
const ajoc_predictionQuantityInput = document.getElementById('ajoc_predictionQuantity');
const ajoc_calculateBtn = document.getElementById('ajoc_calculateBtn');
const ajoc_historicalDataTbody = document.getElementById('ajoc_historicalData');
const ajoc_futurePredictionsTbody = document.getElementById('ajoc_futurePredictions');
const ajoc_predictedValueSpan = document.getElementById('ajoc_predictedValue');
const ajoc_modelUsedSpan = document.getElementById('ajoc_modelUsed');

const ajoc_historicalChartCanvas = document.getElementById('ajoc_historicalChart');
let ajoc_historicalChart = null;

document.addEventListener('DOMContentLoaded', function() {
    ajoc_populateHistoricalData();
    
    ajoc_regressionTypeSelect.addEventListener('change', function() {
        if (this.value === 'polynomial') {
            ajoc_polynomialOptionsDiv.classList.remove('d-none');
            ajoc_updatePolynomialDegreeOptions();
            ajoc_updateQuantityVisibility();
        } else {
            ajoc_polynomialOptionsDiv.classList.add('d-none');
            ajoc_quantityOptionsDiv.classList.add('d-none');
        }
    });
    
    ajoc_polynomialComplexitySelect.addEventListener('change', function() {
        ajoc_updatePolynomialDegreeOptions();
        ajoc_updateQuantityVisibility();
    });
    
    ajoc_calculateBtn.addEventListener('click', ajoc_calculatePrediction);
});

function ajoc_updateQuantityVisibility() {
    const ajoc_regressionType = ajoc_regressionTypeSelect.value;
    const ajoc_polynomialComplexity = ajoc_polynomialComplexitySelect.value;
    
    if (ajoc_regressionType === 'polynomial' && ajoc_polynomialComplexity === 'multiple') {
        ajoc_quantityOptionsDiv.classList.remove('d-none');
    } else {
        ajoc_quantityOptionsDiv.classList.add('d-none');
    }
}

function ajoc_populateHistoricalData() {
    ajoc_historicalDataTbody.innerHTML = '';
    
    ajoc_historicalData.forEach(item => {
        const row = document.createElement('tr');
        
        const formattedValue = new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(item.value);
        
        row.innerHTML = `
            <td>${item.year}</td>
            <td>${item.quantity} ton</td>
            <td>${formattedValue}</td>
        `;
        ajoc_historicalDataTbody.appendChild(row);
    });
    
    ajoc_updateHistoricalChart();
}

function ajoc_updateHistoricalChart() {
    const ctx = ajoc_historicalChartCanvas.getContext('2d');
    
    if (ajoc_historicalChart) {
        ajoc_historicalChart.destroy();
    }
    
    const years = ajoc_historicalData.map(item => item.year);
    const values = ajoc_historicalData.map(item => item.value);
    
    ajoc_historicalChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [{
                label: 'Valor da Produção (R$)',
                data: values,
                borderColor: '#27ae60',
                backgroundColor: 'rgba(39, 174, 96, 0.1)',
                borderWidth: 3,
                pointBackgroundColor: '#27ae60',
                pointRadius: 5,
                fill: true,
                tension: 0.2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Ano'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Valor (R$)'
                    },
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return new Intl.NumberFormat('pt-BR', {
                                style: 'currency',
                                currency: 'BRL'
                            }).format(value);
                        }
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += new Intl.NumberFormat('pt-BR', {
                                style: 'currency',
                                currency: 'BRL'
                            }).format(context.parsed.y);
                            return label;
                        }
                    }
                }
            }
        }
    });
}

function ajoc_updatePolynomialDegreeOptions() {
    const ajoc_complexity = ajoc_polynomialComplexitySelect.value;
    ajoc_polynomialDegreeSelect.innerHTML = '';
    
    if (ajoc_complexity === 'simple') {
        for (let i = 2; i <= 4; i++) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = `Grau ${i}`;
            ajoc_polynomialDegreeSelect.appendChild(option);
        }
    } else {
        for (let i = 2; i <= 4; i++) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = `Grau ${i}`;
            ajoc_polynomialDegreeSelect.appendChild(option);
        }
    }
}

function ajoc_calculatePrediction() {
    const ajoc_regressionType = ajoc_regressionTypeSelect.value;
    const ajoc_predictionYear = parseInt(ajoc_predictionYearInput.value);
    
    let ajoc_predictionQuantity = null;
    if (ajoc_regressionType === 'polynomial' && ajoc_polynomialComplexitySelect.value === 'multiple') {
        ajoc_predictionQuantity = parseFloat(ajoc_predictionQuantityInput.value);
        if (ajoc_predictionQuantity <= 0) {
            alert('Por favor, digite uma quantidade válida maior que zero.');
            return;
        }
    }
    
    if (ajoc_predictionYear < 2024) {
        alert('Por favor, selecione um ano a partir de 2024.');
        return;
    }
    
    const ajoc_years = ajoc_historicalData.map(item => item.year);
    const ajoc_values = ajoc_historicalData.map(item => item.value);
    
    let ajoc_predictedValue, ajoc_modelDescription, ajoc_formula, ajoc_complexity, ajoc_degree;
    
    if (ajoc_regressionType === 'linear') {
        const ajoc_resultValue = ajoc_linearRegression(ajoc_years, ajoc_values, ajoc_predictionYear);
        ajoc_predictedValue = ajoc_resultValue.prediction;
        ajoc_modelDescription = 'Regressão Linear Simples';
        ajoc_formula = `f(x) = ax + b`;
        ajoc_complexity = null;
        ajoc_degree = null;
    } else {
        ajoc_complexity = ajoc_polynomialComplexitySelect.value;
        ajoc_degree = parseInt(ajoc_polynomialDegreeSelect.value);
        
        if (ajoc_complexity === 'simple') {
            const ajoc_resultValue = ajoc_polynomialRegressionSimple(ajoc_years, ajoc_values, ajoc_degree, ajoc_predictionYear);
            ajoc_predictedValue = ajoc_resultValue.prediction;
            ajoc_modelDescription = `Regressão Polinomial Simples (Grau ${ajoc_degree})`;
            ajoc_formula = ajoc_resultValue.formula;
        } else {
            const ajoc_resultValue = ajoc_polynomialRegressionMultiple(ajoc_years, ajoc_values, ajoc_degree, ajoc_predictionYear, ajoc_predictionQuantity);
            ajoc_predictedValue = ajoc_resultValue.prediction;
            ajoc_modelDescription = `Regressão Polinomial Múltipla (Grau ${ajoc_degree})`;
            ajoc_formula = ajoc_resultValue.formula;
        }
    }
    
    const ajoc_formattedValue = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(ajoc_predictedValue);
    
    ajoc_predictedValueSpan.textContent = ajoc_formattedValue;
    ajoc_modelUsedSpan.innerHTML = `<strong>${ajoc_modelDescription}</strong><br><code>${ajoc_formula}</code>`;
    
    ajoc_generateFuturePredictions(ajoc_predictionYear, ajoc_regressionType, ajoc_complexity, ajoc_degree, ajoc_predictionQuantity);
}

function ajoc_generateFuturePredictions(ajoc_targetYear, ajoc_regressionType, ajoc_complexity, ajoc_degree, ajoc_predictionQuantity) {
    const ajoc_years = ajoc_historicalData.map(item => item.year);
    const ajoc_values = ajoc_historicalData.map(item => item.value);
    
    const ajoc_startYear = 2025; // Começar do ano após o último dado histórico (2024)
    const ajoc_predictions = [];
    
    console.log(`Gerando previsões de ${ajoc_startYear} até ${ajoc_targetYear}`);
    console.log(`Modelo: ${ajoc_regressionType}, Complexidade: ${ajoc_complexity}, Grau: ${ajoc_degree}`);
    
    for (let year = ajoc_startYear; year <= ajoc_targetYear; year++) {
        let ajoc_predictedValue;
        
        if (ajoc_regressionType === 'linear') {
            const ajoc_result = ajoc_linearRegression(ajoc_years, ajoc_values, year);
            ajoc_predictedValue = ajoc_result.prediction;
        } else {
            if (ajoc_complexity === 'simple') {
                const ajoc_result = ajoc_polynomialRegressionSimple(ajoc_years, ajoc_values, ajoc_degree, year);
                ajoc_predictedValue = ajoc_result.prediction;
            } else {
                const ajoc_result = ajoc_polynomialRegressionMultiple(ajoc_years, ajoc_values, ajoc_degree, year, ajoc_predictionQuantity);
                ajoc_predictedValue = ajoc_result.prediction;
            }
        }
        
        ajoc_predictions.push({
            year: year,
            value: ajoc_predictedValue,
            model: ajoc_regressionType === 'linear' ? 'Linear' : `Polinomial ${ajoc_complexity} (Grau ${ajoc_degree})`
        });
        
        console.log(`Previsão para ${year}: R$ ${ajoc_predictedValue.toFixed(2)}`);
    }
    
    ajoc_populateFuturePredictionsTable(ajoc_predictions);
}

function ajoc_populateFuturePredictionsTable(ajoc_predictions) {
    ajoc_futurePredictionsTbody.innerHTML = '';
    
    if (ajoc_predictions.length === 0) {
        ajoc_futurePredictionsTbody.innerHTML = `
            <tr>
                <td colspan="3" class="text-center text-muted">
                    Nenhuma previsão calculada ainda
                </td>
            </tr>
        `;
        return;
    }
    
    ajoc_predictions.forEach(prediction => {
        const row = document.createElement('tr');
        
        const formattedValue = new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(prediction.value);
        
        row.innerHTML = `
            <td><strong>${prediction.year}</strong></td>
            <td>${formattedValue}</td>
            <td>${prediction.model}</td>
        `;
        ajoc_futurePredictionsTbody.appendChild(row);
    });
    
    console.log(`Tabela preenchida com ${ajoc_predictions.length} previsões`);
}

function ajoc_linearRegression(ajoc_x, ajoc_y, ajoc_predictionX) {
    const ajoc_slope = 96048.951048951;
    const ajoc_intercept = -193487307.692308;
    
    const ajoc_prediction = ajoc_slope * ajoc_predictionX + ajoc_intercept;
    
    const ajoc_finalPrediction = Math.max(ajoc_prediction, 0);
    
    return {
        prediction: ajoc_finalPrediction,
        slope: ajoc_slope,
        intercept: ajoc_intercept
    };
}

function ajoc_polynomialRegressionSimple(ajoc_x, ajoc_y, ajoc_degree, ajoc_predictionX) {
    let ajoc_prediction;
    let ajoc_formula;
    
    switch(ajoc_degree) {
        case 2:
            const ajoc_a2 = 12534.965035;
            const ajoc_b2 = -50507604.8952463;
            const ajoc_c2 = 50878100961.6813;
            
            ajoc_prediction = ajoc_a2 * Math.pow(ajoc_predictionX, 2) + 
                            ajoc_b2 * ajoc_predictionX + 
                            ajoc_c2;
            ajoc_formula = `f(x) = ax² + bx + c`;
            break;
            
        case 3:
            const ajoc_a3_temp = 899.507891325448;
            const ajoc_b3_temp = -5434435.07089737;
            const ajoc_c3_temp = 10944182298.114;
            const ajoc_d3_temp = -7346690033658.62;
            
            ajoc_prediction = ajoc_a3_temp * Math.pow(ajoc_predictionX, 3) + 
                            ajoc_b3_temp * Math.pow(ajoc_predictionX, 2) + 
                            ajoc_c3_temp * ajoc_predictionX + 
                            ajoc_d3_temp;
            ajoc_formula = `f(x) = ax³ + bx² + cx + d`;
            break;
            
        case 4:
            // Coeficientes para grau 4
            const ajoc_a4_temp = 19.126330146481;
            const ajoc_b4_temp = -153526.481620897;
            const ajoc_c4_temp = 462128281.978166;
            const ajoc_d4_temp = -618237839662.14;
            const ajoc_e4_temp = 310153121491108;
            
            ajoc_prediction = ajoc_a4_temp * Math.pow(ajoc_predictionX, 4) + 
                            ajoc_b4_temp * Math.pow(ajoc_predictionX, 3) + 
                            ajoc_c4_temp * Math.pow(ajoc_predictionX, 2) + 
                            ajoc_d4_temp * ajoc_predictionX + 
                            ajoc_e4_temp;
            ajoc_formula = `f(x) = ax⁴ + bx³ + cx² + dx + e`;
            break;
            
        default:
            const ajoc_linearModel = ajoc_linearRegression(ajoc_x, ajoc_y, ajoc_predictionX);
            ajoc_prediction = ajoc_linearModel.prediction;
            ajoc_formula = `f(x) = ax + b`;
    }
    
    ajoc_prediction = Math.max(ajoc_prediction, 0);
    
    return {
        prediction: ajoc_prediction,
        formula: ajoc_formula
    };
}

function ajoc_polynomialRegressionMultiple(ajoc_x, ajoc_y, ajoc_degree, ajoc_predictionX, ajoc_predictionQuantity) {
    let ajoc_prediction;
    let ajoc_formula;
    
    const ajoc_quantity = ajoc_predictionQuantity || ajoc_historicalData.reduce((sum, item) => sum + item.quantity, 0) / ajoc_historicalData.length;
    
    switch(ajoc_degree) {
        case 2:
            const ajoc_ano1_2 = -36143822.5505407;
            const ajoc_quant1_2 = -442.690784366742;
            const ajoc_ano2_2 = 8973.94503503138;
            const ajoc_quant2_2 = 1.62010738846188;
            const ajoc_intercept_2 = 36393654435.6864;
            
            ajoc_prediction = ajoc_ano1_2 * ajoc_predictionX + 
                            ajoc_quant1_2 * ajoc_quantity +
                            ajoc_ano2_2 * Math.pow(ajoc_predictionX, 2) +
                            ajoc_quant2_2 * Math.pow(ajoc_quantity, 2) +
                            ajoc_intercept_2;
            
            ajoc_formula = `f(x,y) = a + bx + cy + dx² + ey²`;
            break;
            
        case 3:
            // Coeficientes reais fornecidos para grau 3
            const ajoc_ano1_3 = 65827539347.7711;
            const ajoc_quant1_3 = 13831.6567092871;
            const ajoc_ano2_3 = -32658916.4312226;
            const ajoc_quant2_3 = -56.0443438099232;
            const ajoc_ano3_3 = 5400.99929247089;
            const ajoc_quant3_3 = 0.051267433442312;
            const ajoc_intercept_3 = -44227427148103.7;
            
            ajoc_prediction = ajoc_ano1_3 * ajoc_predictionX + 
                            ajoc_quant1_3 * ajoc_quantity +
                            ajoc_ano2_3 * Math.pow(ajoc_predictionX, 2) +
                            ajoc_quant2_3 * Math.pow(ajoc_quantity, 2) +
                            ajoc_ano3_3 * Math.pow(ajoc_predictionX, 3) +
                            ajoc_quant3_3 * Math.pow(ajoc_quantity, 3) +
                            ajoc_intercept_3;
            
            ajoc_formula = `f(x,y) = a + bx + cy + dx² + ey² + fx³ + gy³`;
            break;
            
        case 4:
            // Coeficientes reais fornecidos para grau 4
            const ajoc_ano1_4 = -28235140303776.6;
            const ajoc_quant1_4 = -7827.49628096765;
            const ajoc_ano2_4 = 21010076516.2898;
            const ajoc_quant2_4 = 83.9026538789796;
            const ajoc_ano3_4 = -6948363.68564972;
            const ajoc_quant3_4 = -0.285920549405446;
            const ajoc_ano4_4 = 861.724537521615;
            const ajoc_quant4_4 = 0.000263038619285061;
            const ajoc_intercept_4 = 14229291478344000.00;
            
            ajoc_prediction = ajoc_ano1_4 * ajoc_predictionX + 
                            ajoc_quant1_4 * ajoc_quantity +
                            ajoc_ano2_4 * Math.pow(ajoc_predictionX, 2) +
                            ajoc_quant2_4 * Math.pow(ajoc_quantity, 2) +
                            ajoc_ano3_4 * Math.pow(ajoc_predictionX, 3) +
                            ajoc_quant3_4 * Math.pow(ajoc_quantity, 3) +
                            ajoc_ano4_4 * Math.pow(ajoc_predictionX, 4) +
                            ajoc_quant4_4 * Math.pow(ajoc_quantity, 4) +
                            ajoc_intercept_4;
            
            ajoc_formula = `f(x,y) = a + bx + cy + dx² + ey² + fx³ + gy³ + hx⁴ + iy⁴`;
            break;
            
        default:
            const ajoc_linearModel = ajoc_linearRegression(ajoc_x, ajoc_y, ajoc_predictionX);
            ajoc_prediction = ajoc_linearModel.prediction;
            ajoc_formula = `f(x,y) = a + bx + cy`;
    }
    
    ajoc_prediction = Math.max(ajoc_prediction, 0);
    
    return {
        prediction: ajoc_prediction,
        formula: ajoc_formula
    };
}