# Parametric Parts Generator 1.2.0 — MakerWorld / OpenSCAD

Это отдельный самостоятельный исходник OpenSCAD с 50 параметрическими формами на основе номиналов версии 1.2.0 (публичный main, commit 431e84d). В отличие от экспорта статической STL-сетки, он заново рассчитывает тело на основании выбранного профиля и числовых параметров. Не нужны внешние библиотеки, изображения, STL, шрифты или доступ к интернету.

## Использование

1. Откройте `Parametric-Parts-Generator-1.2.0-MakerWorld.scad` в OpenSCAD 2021.01 или новее.
2. В панели Customizer выберите **Profile**; значения соответствуют профилям 0–49 из настольного приложения.
3. Выберите **Quality** (24 — облегчённая, 48 — стандартная, 72 и 96 — повышенная). Сложные формы и винтовые поверхности при высокой детализации рендерятся дольше.
4. Размеры указаны в мм. Значение **-999** означает «использовать номинал выбранного профиля». Изменяйте нужные поля; ненужные оставляйте -999. При смене профиля ранее заданные вручную значения сохраняются, поэтому верните их в -999 для возврата к номиналу. Не все поля относятся к каждой форме.
5. Нажмите F6 (Render), затем File → Export → Export as STL. Файл передайте слайсеру. Для многоэлементных моделей удобно выбрать отдельную деталь и экспортировать её независимо.

Для MakerWorld можно загрузить этот исходник как параметрический файл, если ваш аккаунт и текущий редактор площадки поддерживают загрузку SCAD и соответствующие функции OpenSCAD. Онлайн-импорт и ограничения облачного движка MakerWorld **не проверены**; подтверждён локальный рендер в OpenSCAD 2021.01 CLI. Не следует считать этот файл опубликованным на MakerWorld.

Пример командной строки:

```bash
openscad -D 'Profile=0' -D 'id=12' -D 'od=18' -D 'height=20' -o sleeve.stl Parametric-Parts-Generator-1.2.0-MakerWorld.scad
openscad -D 'Profile=6' -D 'threadD=10' -D 'pitch=1.5' -D 'threadDepth=0.65' -o coupling.stl Parametric-Parts-Generator-1.2.0-MakerWorld.scad
openscad -D 'Profile=25' -D 'couplingSide=4' -o jaw-set.stl Parametric-Parts-Generator-1.2.0-MakerWorld.scad
```

## Библиотека и основные параметры

| № | Профиль | Ключевые редактируемые поля |
|---:|---|---|
|0|Цилиндрическая втулка|id, od, height, ch, ich|
|1|Фланцевая втулка|id, od, height, flange, flangeH, ch, ich|
|2|Проставка|id, od, height, ch, ich|
|3|Ступенчатый переходник|id, od, id2, od2, height, step|
|4|Конический переходник|id, od, id2, od2, height, lead|
|5|Штуцер под шланг|id, od, height, step, lead, barb, barbs, barbH|
|6|Резьбовая муфта|od, height, gripHex, threadD, pitch, threadDepth, threadType, left, innerThreadLen|
|7|Резьбовой переходник|height, grip, gripHex, threadLen, threadD, pitch, threadDepth, threadType, left, innerThreadLen; threadD2, pitch2, threadDepth2, threadType2, left2|
|8|Эксцентрическая втулка|id, od, height, eccentricity, ch, ich|
|9|Разрезная зажимная втулка|id, od, height, splitGap, boltDiameter, boltSpacing, clampLug, tapDepth|
|10|Болтовой фланец|id, od, height, pcd, holes, boltDiameter, ch, ich|
|11|Шлицевая втулка|id, od, height, splineMajor, splineWidth, splineCount, ch|
|12|Угловой отвод|id, od, bendRadius, angle, lead|
|13|Тройник|id, od, branchID, branchOD, runLength, branchLength|
|14|Коническая закрепительная втулка|id, od, height, slotWidth, threadD, threadLen, pitch, threadDepth, threadType, left|
|15|Защёлкивающаяся втулка|id, od, height, flange, flangeH, panelThickness, snapTabs, snapHeight, slotWidth|
|16|Резьбовая стойка|height, grip, maleLength, blindDepth, innerThreadLen; threadD, pitch, threadDepth, threadType, left; threadD2, pitch2, threadDepth2, threadType2, left2|
|17|Шпоночная втулка|id, od, height, keyWidth, keyDepth, ch|
|18|Шаровая втулка|id, od, height, ich|
|19|Ребристая заглушка трубы|od, height, tubeWall, tubeShape, plugHead, ribs, ribHeight, ch|
|20|Резьбовая вставка в трубу|od, height, tubeWall, tubeShape, plugHead, ribs, ribHeight, blindDepth, innerThreadLen, threadD, pitch, threadDepth, threadType, left|
|21|Эллиптическая заглушка|od, height, tubeWall, lead|
|22|Четырёхходовая крестовина|id, od, branchID, branchOD, runLength, branchLength; innerThreadLen, threadD, pitch, threadDepth, threadType, left; в случае разных патрубков threadD2, pitch2, threadDepth2, threadType2, left2|
|23|Y-разветвитель|id, od, branchID, branchOD, runLength, branchLength, branchAngle, barbs, barbH, lead|
|24|Втулка с D-отверстием|id, od, height, flatDistance, ch|
|25|Кулачковая муфта|id, id2, od, height, tubeWall, jawCount, jawDepth, jawGap, couplingSide; независимые jawBoreA/B, jawFlatA/flatDistance, jawKeyWidthA/B и jawKeyDepthA/B, jawScrewDiameterA/B, jawScrewCountA/B, jawScrewAngleA/B, jawScrewOffsetA/B, jawScrewPitchA/B, jawScrewDepthA/B, jawScrewModeA/B|
|26|Переход воздуховода|rectWidth, rectLength, od, height, tubeWall, cornerRadius, lead|
|27|Двойной резьбовой ниппель|id, height, grip, threadLen, threadLen2; обе группы threadD/pitch/depth/form/direction|
|28|Переходная резьбовая муфта|od, od2, height, threadLen, threadLen2, ribs, ribHeight; обе группы резьбы|
|29|Резьбовой колпак|od/grip, gripHex, height, blindDepth, innerThreadLen, threadD, pitch, threadDepth, threadType, left|
|30|Резьбовая пробка|od/grip, gripHex, height, threadLen, threadD, pitch, threadDepth, threadType, left|
|31|Эксцентрический переход трубы|id, od, id2, od2, height, lead, eccentricity|
|32|Двухсторонний редукционный штуцер|id, id2, barb, barb2, barbs, barbs2, barbH, barbH2, barbLen1, barbLen2, flange, flangeH, lead; общая высота вычисляется|
|33|Проходной штуцер с гайкой|id, id2, height, barb/barb2, barbs/barbs2, barbH/barbH2, barbLen1/barbLen2, threadLen, threadD, pitch, threadDepth, threadType, left, flange, flangeH, nutAcross, nutThickness, nutClearance, couplingSide|
|34|Двухболтовая опора вала|id, od, rectWidth, rectLength, height, flangeH, boltSpacing, boltDiameter, mountHoleShape, ch|
|35|Разъёмный кабельный ввод|id, flange, height, threadLen, threadD, pitch, threadDepth, threadType, left, splitGap, nutAcross, nutThickness, nutClearance, couplingSide|
|36|Звёздчатая рукоятка|od, height, lobes, lobeDepth, grip, blindDepth, insertMode, threadD, pitch, threadDepth, threadType, left, innerThreadLen|
|37|Площадка под кабельную стяжку|rectWidth, rectLength, height, tieWidth, tieThickness, boltDiameter, ch|
|38|P-скоба под кабель|id, strapWidth, strapThickness, splitGap, boltDiameter, mountOffset, armWidth, bendRadius, ch|
|39|Шарнирная петля|rectWidth, rectLength, armThickness, pinD, knuckles, hingeGap, boltDiameter, boltSpacing, mountOffset, ch, couplingSide|
|40|Верстачный упор|id, od, flange, flangeH, height, ch, ich; id=0 — сплошной|
|41|Т-гайка DIN 508|rectWidth, rectLength, height, slotWidth2, flangeH, threadD, pitch, threadDepth, threadType, left, innerThreadLen, insertMode, nutAcross, nutThickness, ch|
|42|Ручка-скоба|rectLength, boltSpacing, legHeight, armWidth, armThickness, boltDiameter, blindDepth, ch|
|43|Угловой кронштейн|rectWidth, rectLength, height, armThickness, strapThickness, holes, boltDiameter (ширина окна), slotWidth2 (длина окна), boltSpacing, mountOffset, ch|
|44|Адаптер DIN-рейки|rectWidth, rectLength, height, railWidth, railLip, strapThickness, armThickness, boltDiameter, boltSpacing, mountOffset, mountHoleShape, ch|
|45|Регулируемая ножка|od, height, flangeH, grip, threadD, pitch, threadDepth, threadType, left, blindDepth, innerThreadLen, cornerRadius, ch|
|46|Зубчатый шкив T5|id, toothCount, beltPitch, toothDepth, beltWidth, flange, flangeH, ch, ich|
|47|Направляющий ролик|od, id, height, grooveWidth, grooveDepth, bearingOD, bearingWidth, ch, ich|
|48|Спицевой маховик|od, id, height, rimThickness, spokeCount, spokeWidth, flange, flangeH, handleDiameter, handleLength, ch, ich|
|49|Корпус шариковой защёлки|rectWidth, rectLength, height, ballDiameter, springDepth, boltDiameter, boltSpacing, strikeGap, ch, couplingSide|

Общие параметры `clearance` (диаметральный зазор) и `outerOffset` (коррекция размера корпуса) применяются в тех формулах, которые их используют. `shrink` масштабирует всю модель на 1/(1−shrink/100) и ограничен 0–10 %. `nutClearance` отдельно управляет фитингом гайки.

### Особые режимы

- Кулачковая муфта (25): `couplingSide=0` — собранная муфта, 1 — A, 2 — B, 3 — эластичная звезда, 4 — три разложенные на столе детали. Для обоих отверстий `jawBoreA/B`: 0 круг, 1 D-лыска, 2 шпоночный паз. `jawScrewDiameterA/B=0` отключает соответствующие радиальные отверстия; в остальных случаях доступны длина/угол/число и параметры винтовой поверхности, `jawScrewModeA/B=1` — цилиндр под нарезку.
- Проходной штуцер (33): 0 — комплект, 1 — корпус, 2 — гайка.
- Разъёмный кабельный ввод (35): 0 — две половины корпуса + гайка, 1 — корпус, 2 — гайка, 3 — две половины вставки отдельно.
- Шарнирная петля (39): 0 — две створки и ось, 1 — створка A, 2 — створка B, 3 — ось.
- Шариковая защёлка (49): 0 — комплект, 1 — корпус, 2 — ответная часть.
- Звёздчатая рукоятка (36): `insertMode=0` — карман под покупную металлическую гайку, 1 — моделируемая глухая резьба. Т-гайка (41): 0 — резьба, 1 — выборка под покупную гайку. Различие режимов сохранено из исходного приложения.
- `threadDepth=0` и `threadDepth2=0` рассчитывают модельную глубину по шагу и типу резьбы; положительное значение задаёт собственную радиальную глубину. `threadType=0` — метрический профиль с усечением, 1 — скруглённый Whitworth; `left=1` — левая резьба. Вторая группа параметров действует аналогично.
- `flangeH=0` у шкива (46) убирает бурты; `grooveDepth=0` у ролика (47) убирает канавку, `bearingWidth=0` убирает посадку подшипника.
- `handleLength=0` у маховика (48) отключает неподвижную рукоять.

## Отличия от приложения Windows/Linux/macOS

Это самостоятельный порт конструкций, **не побитовое и не идентичное по геометрии воспроизведение** движка TypeScript/Manifold. Номинальные размеры профилей взяты из 1.2.0, но вычисления выполняются OpenSCAD с собственным алгоритмом CSG, и детализация/объём/триангуляция могут отличаться.
- Винтовые участки действительно параметрические, но имеют упрощённые винтовые профили. Не воспроизводятся все переходные участки начала/сбега, конусы и фаски резьбы desktop; посадку калибрами не проверяли.
- 3, 4, 5, 14, 15, 17–24, 26, 28, 31–36, 38–45: отдельные фаски, скругления, штампованные/литьевые детали, форма рёбер и градиенты могут быть упрощены; у некоторых профилей фаски лишь учитываются при проверке размеров, а геометрически не строятся. Ступенчатый и конический переходы упрощены; эксцентрический переход 31 и воздуховод 26 используют линейную CSG-аппроксимацию. Полости 19/20, каналы 22 и все 3 порта 23 моделируются.
- 12–13, 22–23: узлы труб рассчитаны через булевы объединения, а не идентичную desktop сетку. 22 имеет настоящие винтовые участки на всех четырёх концах.
- 32: общая длина вычислена из длин двух наконечников и бурта; схематический профиль ёлочек. 33: независимые зазоры у гайки, но вместо лепестковой гайки реализован шестигранник. 35: условный квадратный карман и разрез; не сертифицированный гермоввод.
- 34: геометрическая двухболтовая опора без подшипника; 42 ручка с упрощённой угловой фаской, не заводская литая форма. 43 без литьевых центрирующих выступов. 44 зацепы под надвигание с торца DIN-рейки, а не заводская пружинная защёлка. 45 пятка с упрощённой кромкой.
- 25: детали муфты имеют независимые реальные круглые/D/шпоночные отверстия и винтовые радиальные каналы; мелкие фаски и упругие свойства звезды не рассчитаны.
- 46: зубчатый шкив использует трапецеидальное приближение корня/вершины зуба; 47 посадка подшипника и 48 маховик — проектная геометрия, не заводские механизмы. 49 не содержит металлических шариков и пружин.
- Каталог 197 справочных типоразмеров, графический интерфейс, экспорт JSON/OBJ, интерактивный вид стола и автоматический предел A1/H2S не перенесены в SCAD. Выбирайте параметры и проверяйте размеры/ориентацию в слайсере.
- Отчёт тестирования проверяет геометрию, не технологическую пригодность. При пользовательских значениях некоторые комбинации закономерно отклоняются проверками `assert`; разумные пределы и допуски должны подбираться по реальной детали. Не утверждается, что проверки предотвращают все ошибочные сочетания.

## Проверка

OpenSCAD CLI 2021.01: все 50 номинальных профилей экспортированы в STL при Quality=24; исправленные формы повторно экспортированы. Проверены отсутствие предупреждений/ошибок, корректная ориентация, нулевое число незамкнутых рёбер и вырожденных граней, положительный объём и ожидаемое количество отдельных тел. Примеры независимых вариантов параметров проверялись отдельно. Числовые отчёты находятся в [SCAD-QA.csv](SCAD-QA.csv).

Не проверялись физическая печать/сборка, прочность, соответствие нормативам, электрические свойства, коммерческая пригодность, онлайн-рендер MakerWorld. Не используйте такие модели в ответственных тормозных, напорных, газовых, электрических, несущих или силовых узлах без профессиональной инженерной оценки и испытаний.
