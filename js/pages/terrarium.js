/* ============================================================
   terrarium.js — 가상 테라리움 페이지(terrarium.html) 동작
   유리 항아리에 SVG 식물을 드래그로 배치하고 크기/회전/겹침을 조절,
   AI 자동 구도 정렬과 PNG 사진 저장 기능을 제공합니다.
   쇼핑몰 데이터(App.store)와는 독립적으로 동작하는 자체 완결 모듈입니다.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    let plantsData = []; // 배치된 식물 데이터 [{ id, type, name, x, y, scale, rotate, zIndex, flip }]
    let selectedPlantId = null;
    let nextPlantId = 1;
    let dragTarget = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartLeft = 0;
    let dragStartTop = 0;

    // --- DOM Elements ---
    const jarInner = document.getElementById('jar-inner-space');
    const jarContainer = document.getElementById('terrarium-container');
    const modifierControls = document.getElementById('modifier-controls');
    const selectedPlantName = document.getElementById('selected-plant-name');
    const controlScale = document.getElementById('control-scale');
    const controlRotate = document.getElementById('control-rotate');
    const scaleValText = document.getElementById('scale-val');
    const rotateValText = document.getElementById('rotate-val');
    const btnLayerUp = document.getElementById('btn-layer-up');
    const btnLayerDown = document.getElementById('btn-layer-down');
    const btnFlip = document.getElementById('btn-flip');
    const btnDelete = document.getElementById('btn-delete');
    
    const toggleMist = document.getElementById('toggle-mist');
    const toggleSunbeam = document.getElementById('toggle-sunbeam');
    const themeSelect = document.getElementById('theme-select');
    
    const btnAiLayout = document.getElementById('btn-ai-layout');
    const btnResetJar = document.getElementById('btn-reset-jar');
    const btnCapture = document.getElementById('btn-capture');

    const mistLayer = document.getElementById('mist-layer');
    const sunbeamLayer = document.getElementById('sunbeam-layer');

    // --- Plant Config & Meta ---
    const PLANT_TYPES = {
        'albo': { name: '알보 몬스테라', svgId: 'svg-plant-albo', defaultScale: 1.0 },
        'yellow': { name: '옐로 몬스테라', svgId: 'svg-plant-yellow', defaultScale: 0.9 },
        'pink-princess': { name: '핑크 프린세스', svgId: 'svg-plant-pink-princess', defaultScale: 0.8 },
        'crystal-hope': { name: '크리스탈 호프', svgId: 'svg-plant-crystal-hope', defaultScale: 0.85 },
        'jeju-ficus': { name: '제주애기모람', svgId: 'svg-plant-jeju-ficus', defaultScale: 0.65 },
        'jewel-orchid': { name: '보석란', svgId: 'svg-plant-jewel-orchid', defaultScale: 0.55 }
    };

    // --- Initialize Pickers Preview ---
    function initPickers() {
        Object.keys(PLANT_TYPES).forEach(type => {
            const previewContainer = document.getElementById(`picker-${type}-img`);
            if (previewContainer) {
                const svgId = PLANT_TYPES[type].svgId;
                previewContainer.innerHTML = `
                    <svg viewBox="0 0 200 200" width="100%" height="100%">
                        <use href="#${svgId}"></use>
                    </svg>
                `;
            }
        });
    }

    // --- Selection Helper ---
    function selectPlant(id) {
        selectedPlantId = id;
        
        // 이전 선택 해제
        document.querySelectorAll('.placed-plant').forEach(el => el.classList.remove('selected'));

        if (id === null) {
            modifierControls.style.opacity = '0.5';
            modifierControls.style.pointerEvents = 'none';
            selectedPlantName.innerText = '선택된 식물 없음';
            return;
        }

        const plantData = plantsData.find(p => p.id === id);
        const plantEl = document.getElementById(`plant-${id}`);
        
        if (plantData && plantEl) {
            plantEl.classList.add('selected');
            
            // 컨트롤러 활성화 및 값 갱신
            modifierControls.style.opacity = '1';
            modifierControls.style.pointerEvents = 'auto';
            selectedPlantName.innerText = `${plantData.name} (#${id})`;
            
            controlScale.value = plantData.scale;
            scaleValText.innerText = `${Math.round(plantData.scale * 100)}%`;
            
            controlRotate.value = plantData.rotate;
            rotateValText.innerText = `${plantData.rotate}°`;
        }
    }

    // --- Render Placed Plant Transform ---
    function updatePlantTransform(plantData, element) {
        const flipScale = plantData.flip ? -1 : 1;
        element.style.transform = `translate(-50%, -50%) scale(${plantData.scale * flipScale}, ${plantData.scale}) rotate(${plantData.rotate}deg)`;
        element.style.zIndex = plantData.zIndex;
        element.style.left = `${plantData.x}%`;
        element.style.top = `${plantData.y}%`;
    }

    // --- Add Plant to Jar ---
    function addPlant(type, x = 50, y = 50, customScale = null, customRotate = 0, customZ = null, customFlip = false, animate = true) {
        const config = PLANT_TYPES[type];
        if (!config) return;

        const id = nextPlantId++;
        const defaultZ = customZ !== null ? customZ : (plantsData.length + 10);
        const scale = customScale !== null ? customScale : config.defaultScale;

        const plantData = {
            id,
            type,
            name: config.name,
            x, y,
            scale,
            rotate: customRotate,
            zIndex: defaultZ,
            flip: customFlip
        };

        plantsData.push(plantData);

        // DOM Element 생성
        const wrapper = document.createElement('div');
        wrapper.className = 'placed-plant';
        wrapper.id = `plant-${id}`;
        if (animate) wrapper.classList.add('pop-in');

        wrapper.innerHTML = `
            <svg viewBox="0 0 200 200">
                <use href="#${config.svgId}"></use>
            </svg>
            <div class="drag-handle"></div>
        `;

        jarInner.appendChild(wrapper);
        updatePlantTransform(plantData, wrapper);

        // 이벤트 바인딩
        wrapper.addEventListener('mousedown', (e) => startDrag(e, id));
        wrapper.addEventListener('touchstart', (e) => startDrag(e, id), { passive: false });

        // 클릭 선택 처리
        wrapper.addEventListener('click', (e) => {
            e.stopPropagation();
            selectPlant(id);
        });

        // 드래그 종료 시 애니메이션 클래스 제거
        if (animate) {
            setTimeout(() => {
                wrapper.classList.remove('pop-in');
            }, 500);
        }

        selectPlant(id);
        return id;
    }

    // --- Drag and Drop Logic ---
    function startDrag(e, id) {
        // Z-index 조작 버튼 등 폼 포커스를 잃게 하지 않기 위해 기본 동작 제어
        if (e.target.classList.contains('drag-handle')) {
            e.preventDefault();
        }
        
        selectPlant(id);
        const plantData = plantsData.find(p => p.id === id);
        const plantEl = document.getElementById(`plant-${id}`);
        if (!plantData || !plantEl) return;

        dragTarget = plantEl;
        
        const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;

        dragStartX = clientX;
        dragStartY = clientY;

        // 퍼센트 기반 위치이므로 드래그 시작 시점의 퍼센트값 저장
        dragStartLeft = plantData.x;
        dragStartTop = plantData.y;

        dragTarget.classList.add('dragging');

        document.addEventListener('mousemove', drag);
        document.addEventListener('touchmove', drag, { passive: false });
        document.addEventListener('mouseup', endDrag);
        document.addEventListener('touchend', endDrag);
    }

    function drag(e) {
        if (!dragTarget || selectedPlantId === null) return;
        if (e.cancelable) e.preventDefault();

        const plantData = plantsData.find(p => p.id === selectedPlantId);
        if (!plantData) return;

        const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;

        const deltaX = clientX - dragStartX;
        const deltaY = clientY - dragStartY;

        // 항아리 크기에 맞추어 픽셀 이동거리를 퍼센트 이동거리로 변환
        const jarRect = jarInner.getBoundingClientRect();
        const percentX = (deltaX / jarRect.width) * 100;
        const percentY = (deltaY / jarRect.height) * 100;

        // 새로운 위치 산정 (경계 한계 설정 - 컨테이너 밖으로 아예 사라지지 않게)
        let newX = Math.max(5, Math.min(95, dragStartLeft + percentX));
        let newY = Math.max(10, Math.min(92, dragStartTop + percentY));

        plantData.x = parseFloat(newX.toFixed(1));
        plantData.y = parseFloat(newY.toFixed(1));

        updatePlantTransform(plantData, dragTarget);
    }

    function endDrag() {
        if (dragTarget) {
            dragTarget.classList.remove('dragging');
            dragTarget = null;
        }
        document.removeEventListener('mousemove', drag);
        document.removeEventListener('touchmove', drag);
        document.removeEventListener('mouseup', endDrag);
        document.removeEventListener('touchend', endDrag);
    }

    // --- Modifier Control Handlers ---
    if (controlScale) {
        controlScale.addEventListener('input', (e) => {
            if (selectedPlantId === null) return;
            const plantData = plantsData.find(p => p.id === selectedPlantId);
            const plantEl = document.getElementById(`plant-${selectedPlantId}`);
            if (plantData && plantEl) {
                plantData.scale = parseFloat(e.target.value);
                scaleValText.innerText = `${Math.round(plantData.scale * 100)}%`;
                updatePlantTransform(plantData, plantEl);
            }
        });
    }

    if (controlRotate) {
        controlRotate.addEventListener('input', (e) => {
            if (selectedPlantId === null) return;
            const plantData = plantsData.find(p => p.id === selectedPlantId);
            const plantEl = document.getElementById(`plant-${selectedPlantId}`);
            if (plantData && plantEl) {
                plantData.rotate = parseInt(e.target.value);
                rotateValText.innerText = `${plantData.rotate}°`;
                updatePlantTransform(plantData, plantEl);
            }
        });
    }

    if (btnLayerUp) {
        btnLayerUp.addEventListener('click', () => {
            if (selectedPlantId === null) return;
            const plantData = plantsData.find(p => p.id === selectedPlantId);
            const plantEl = document.getElementById(`plant-${selectedPlantId}`);
            if (plantData && plantEl) {
                plantData.zIndex += 1;
                updatePlantTransform(plantData, plantEl);
            }
        });
    }

    if (btnLayerDown) {
        btnLayerDown.addEventListener('click', () => {
            if (selectedPlantId === null) return;
            const plantData = plantsData.find(p => p.id === selectedPlantId);
            const plantEl = document.getElementById(`plant-${selectedPlantId}`);
            if (plantData && plantEl) {
                // zIndex가 마이너스나 이끼 레이어(흙 0, 돌 5) 아래로 너무 떨어지지 않게 보호
                plantData.zIndex = Math.max(6, plantData.zIndex - 1);
                updatePlantTransform(plantData, plantEl);
            }
        });
    }

    if (btnFlip) {
        btnFlip.addEventListener('click', () => {
            if (selectedPlantId === null) return;
            const plantData = plantsData.find(p => p.id === selectedPlantId);
            const plantEl = document.getElementById(`plant-${selectedPlantId}`);
            if (plantData && plantEl) {
                plantData.flip = !plantData.flip;
                updatePlantTransform(plantData, plantEl);
            }
        });
    }

    if (btnDelete) {
        btnDelete.addEventListener('click', () => {
            if (selectedPlantId === null) return;
            const plantEl = document.getElementById(`plant-${selectedPlantId}`);
            if (plantEl) {
                plantEl.remove();
                plantsData = plantsData.filter(p => p.id !== selectedPlantId);
                selectPlant(null);
            }
        });
    }

    // --- Global Environments & Filters ---
    if (toggleMist) {
        toggleMist.addEventListener('click', () => {
            const active = mistLayer.classList.toggle('active');
            toggleMist.classList.toggle('active', active);
        });
    }

    if (toggleSunbeam) {
        toggleSunbeam.addEventListener('click', () => {
            const active = sunbeamLayer.classList.toggle('active');
            toggleSunbeam.classList.toggle('active', active);
        });
    }

    if (themeSelect) {
        themeSelect.addEventListener('change', (e) => {
            // 모든 이전 테마 클래스 제거
            jarContainer.className = 'terrarium-container';
            const theme = e.target.value;
            jarContainer.classList.add(`theme-${theme}`);
        });
        // 기본값 세팅
        jarContainer.classList.add(`theme-${themeSelect.value}`);
    }

    // --- Reset Jar ---
    function resetJar() {
        jarInner.querySelectorAll('.placed-plant').forEach(el => el.remove());
        plantsData = [];
        selectPlant(null);
    }
    
    if (btnResetJar) {
        btnResetJar.addEventListener('click', () => {
            if (plantsData.length === 0 || confirm('테라리움을 비우시겠습니까?')) {
                resetJar();
            }
        });
    }

    // --- picker 카드 클릭 시 추가 ---
    document.querySelectorAll('.picker-card').forEach(card => {
        card.addEventListener('click', () => {
            const type = card.dataset.plantType;
            if (type) {
                // 화면 중앙 부근에 임의의 오프셋을 두어 겹치지 않게 생성
                const rx = 40 + Math.random() * 20;
                const ry = 45 + Math.random() * 20;
                addPlant(type, rx, ry);
            }
        });
    });

    // --- AI 최적 구도 자동 배치 프리셋 (사용자 요청 패턴 반영) ---
    function applyAiLayout() {
        resetJar();

        // 1. 큰 식물: 알보 몬스테라 & 옐로 몬스테라 (뒤와 옆 배치, Z-index 10~12)
        // 알보 몬스테라 2개 (왼쪽 뒤, 오른쪽 뒤)
        addPlant('albo', 30, 30, 1.45, -15, 10, false, false);
        addPlant('albo', 72, 28, 1.55, 10, 11, true, false);
        // 옐로 몬스테라 (오른쪽 뒤/옆쪽 배치)
        addPlant('yellow', 15, 42, 1.25, -5, 12, false, false);
        addPlant('yellow', 85, 45, 1.15, 20, 13, true, false);

        // 2. 중심 및 하단: 핑크프린세스 & 크리스탈 호프 (Z-index 20~25)
        // 핑크프린세스 2개 (중앙 약간 왼쪽과 오른쪽)
        addPlant('pink-princess', 38, 62, 0.95, -10, 20, false, false);
        addPlant('pink-princess', 62, 60, 0.90, 15, 21, true, false);
        // 크리스탈 호프 (하트모양 벨벳잎, 중앙 하단부 균형)
        addPlant('crystal-hope', 23, 67, 0.90, -5, 22, false, false);
        addPlant('crystal-hope', 76, 68, 0.95, 12, 23, true, false);

        // 3. 바위 및 바닥: 제주애기모람 넝쿨 (Z-index 15~18, 일부 바위 뒤/위로 통과하도록 배치)
        addPlant('jeju-ficus', 10, 78, 0.75, 45, 15, false, false);
        addPlant('jeju-ficus', 48, 80, 0.65, 0, 16, false, false);
        addPlant('jeju-ficus', 90, 75, 0.70, -35, 17, true, false);

        // 4. 식물들 사이사이: 신비로운 보석란 배치 (Z-index 30~35, 가장 앞쪽 및 사이사이에 빛나는 포인트)
        addPlant('jewel-orchid', 32, 73, 0.58, -25, 30, false, false);
        addPlant('jewel-orchid', 50, 70, 0.52, 5, 31, false, false);
        addPlant('jewel-orchid', 65, 72, 0.56, 20, 32, true, false);
        addPlant('jewel-orchid', 80, 76, 0.50, 45, 33, false, false);

        // 배치 후 모든 식물에 등장 페이드인 애니메이션 일괄 적용
        document.querySelectorAll('.placed-plant').forEach((el, idx) => {
            el.style.opacity = '0';
            el.style.transform += ' scale(0.1)';
            setTimeout(() => {
                el.style.transition = 'all 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                el.style.opacity = '1';
                const pData = plantsData.find(p => p.id === parseInt(el.id.replace('plant-', '')));
                if (pData) {
                    updatePlantTransform(pData, el);
                }
                // 애니메이션 완료 후 트랜지션 해제 (드래그 지연 방지)
                setTimeout(() => {
                    el.style.transition = 'none';
                }, 800);
            }, idx * 60); // 순차적으로 쇽쇽 나타남
        });

        // AI 배치 완료 후 선택 해제
        selectPlant(null);
    }

    if (btnAiLayout) {
        btnAiLayout.addEventListener('click', applyAiLayout);
    }

    // --- Canvas Capture & Save Image ---
    function captureTerrarium() {
        const jarRect = jarInner.getBoundingClientRect();
        
        // 1. 임시 캔버스 생성 (고해상도를 위해 2배 스케일링)
        const scaleFactor = 2;
        const canvas = document.createElement('canvas');
        canvas.width = jarRect.width * scaleFactor;
        canvas.height = jarRect.height * scaleFactor;
        const ctx = canvas.getContext('2d');
        ctx.scale(scaleFactor, scaleFactor);

        // 2. 테라리움 배경 흙/바위 렌더링 (CSS 그라데이션 및 돌 객체들)
        // 2-1. 투명 둥근 그릇 형태 클리핑 (옵션: 구형 마스크)
        ctx.save();
        
        // 2-2. 흙 바닥 그리기
        ctx.fillStyle = '#291d17'; // 어두운 배합토 색
        ctx.beginPath();
        ctx.ellipse(jarRect.width/2, jarRect.height * 0.82, jarRect.width * 0.46, jarRect.height * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#443228'; // 얕은 흙 색
        ctx.beginPath();
        ctx.ellipse(jarRect.width/2, jarRect.height * 0.78, jarRect.width * 0.44, jarRect.height * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();

        // 2-3. 바위 그리기
        ctx.fillStyle = '#5A5E5B'; // 돌 색상
        // Rock 1
        ctx.beginPath();
        ctx.arc(jarRect.width * 0.3, jarRect.height * 0.78, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6E726F';
        // Rock 2
        ctx.beginPath();
        ctx.arc(jarRect.width * 0.65, jarRect.height * 0.8, 20, 0, Math.PI * 2);
        ctx.fill();

        // 3. 배치된 모든 식물 SVG를 Z-index 순으로 정렬하여 캔버스에 그리기
        const sortedPlants = [...plantsData].sort((a, b) => a.zIndex - b.zIndex);
        
        let loadedCount = 0;
        if (sortedPlants.length === 0) {
            finalizeCapture();
            return;
        }

        sortedPlants.forEach(plant => {
            const config = PLANT_TYPES[plant.type];
            const svgNode = document.getElementById(config.svgId);
            
            if (!svgNode) {
                loadedCount++;
                if (loadedCount === sortedPlants.length) finalizeCapture();
                return;
            }

            // SVG 소스를 완성된 독립 인라인 SVG 코드로 빌드
            const svgDefs = document.querySelector('svg defs').outerHTML;
            const svgText = `
                <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
                    ${svgDefs}
                    <use href="#${config.svgId}"></use>
                </svg>
            `;

            const img = new Image();
            const blob = new Blob([svgText], {type: 'image/svg+xml;charset=utf-8'});
            const url = URL.createObjectURL(blob);

            img.onload = function() {
                ctx.save();
                
                // 식물의 위치 퍼센트를 픽셀 좌표로 변환
                const px = (plant.x / 100) * jarRect.width;
                const py = (plant.y / 100) * jarRect.height;
                
                // transform 변환 행렬 적용 (Translate, Scale, Rotate)
                ctx.translate(px, py);
                
                const flipScale = plant.flip ? -1 : 1;
                ctx.scale(plant.scale * flipScale, plant.scale);
                ctx.rotate((plant.rotate * Math.PI) / 180);
                
                // 이미지 중심이 (px, py)에 오도록 그림 (식물 SVG 기준 크기가 200x200이므로 중심은 -100, -100)
                ctx.drawImage(img, -100, -100, 200, 200);
                ctx.restore();
                
                URL.revokeObjectURL(url);
                loadedCount++;
                if (loadedCount === sortedPlants.length) {
                    finalizeCapture();
                }
            };
            img.onerror = function() {
                loadedCount++;
                if (loadedCount === sortedPlants.length) finalizeCapture();
            };
            img.src = url;
        });

        function finalizeCapture() {
            ctx.restore(); // 클리핑 해제

            // 4. 안개 및 햇살 레이어 연출 (켜져 있는 경우에만 캔버스에 반투명 오버레이로 렌더링)
            if (mistLayer.classList.contains('active')) {
                const mistGrad = ctx.createLinearGradient(0, jarRect.height * 0.4, 0, jarRect.height);
                mistGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
                mistGrad.addColorStop(0.5, 'rgba(230, 240, 235, 0.25)');
                mistGrad.addColorStop(1, 'rgba(200, 215, 205, 0.4)');
                ctx.fillStyle = mistGrad;
                ctx.fillRect(0, 0, jarRect.width, jarRect.height);
            }

            if (sunbeamLayer.classList.contains('active')) {
                // 대각선 햇살 그리기
                ctx.fillStyle = 'rgba(255, 253, 230, 0.15)';
                ctx.beginPath();
                ctx.moveTo(jarRect.width * 0.1, 0);
                ctx.lineTo(jarRect.width * 0.5, 0);
                ctx.lineTo(jarRect.width * 0.9, jarRect.height);
                ctx.lineTo(jarRect.width * 0.4, jarRect.height);
                ctx.closePath();
                ctx.fill();
            }

            // 5. 유리구 마스크 및 외곽 반사 라인 (항아리 투명광 연출)
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(jarRect.width/2, jarRect.height/2, Math.min(jarRect.width, jarRect.height) * 0.49, 0, Math.PI * 2);
            ctx.stroke();

            // 6. 이미지 저장 다운로드 트리거
            const imgDataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = `my-plant-terrarium-${Date.now()}.png`;
            link.href = imgDataUrl;
            link.click();
        }
    }

    if (btnCapture) {
        btnCapture.addEventListener('click', captureTerrarium);
    }

    // --- Page Background Click: Deselect Selected Plant ---
    document.addEventListener('click', (e) => {
        // 드래그 중이거나 식물 자체 클릭, 혹은 컨트롤 패널 클릭인 경우에는 선택 해제하지 않음
        if (e.target.closest('.placed-plant') || e.target.closest('.terrarium-panel') || e.target.closest('.toggle-btn') || e.target.closest('.theme-select')) {
            return;
        }
        selectPlant(null);
    });

    // --- Initialize ---
    initPickers();
    selectPlant(null);
});
