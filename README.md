# Timofey Awards

Персональное вручение для Тимофея с тремя 3D-подарками и Roblox Gift Card. [Открыть сайт на GitHub Pages](https://yuryfurniture2016.github.io/timofey-wins/)

## Финальные правки

- В левом углу верхней панели теперь GIF TIMOFEY и Crimson Gift of Good Citizenship из каталога 2008 года. Шапка использует предоставленный баннер Roblox OBC. [Подарок в каталоге Roblox](https://www.roblox.com/catalog/6020380/Opened-Crimson-Gift-of-Good-Citizenship)
- Для панели, кнопок и карточек использованы приёмы эпохи OBC. Verdana, прямые рамки, серый градиент и белые поля превью взяты за ориентиры при сверке архивов. [2011-Roblox](https://github.com/Xammand/2011-Roblox) · [RobloxFrontend](https://github.com/hdhw/RobloxFrontend) · [oldblox](https://github.com/OLDBLOX/oldblox) · [2012-roblox](https://github.com/real608/2012-roblox)
- Синяя Game Card в каталоге и окошке выдачи использует миниатюру исторического предмета Roblox. В окошке показаны администратор `noFilter.webp` и предоставленный значок `d9f66953c7a13ca95d37ee70c189ff09.webp`. Номинал на исторической иллюстрации относится к изображённой карте. Код выдаёт организатор. [Game Card в каталоге Roblox](https://www.roblox.com/catalog/37821008/ROBLOX-Best-Buy-Card)
- На шашечном поле танцует Noob. В существующем блоке баннеров размещены `BZENMR7QSPHYRBFC3NHBZDNQPCKG73BW.gif` и `Y4HDLPZE6QCONYNS2G3VOTOFUYNQUPPT.gif`. В подвале добавлены Sweetie и красная эмблема Roblox, которая также служит favicon.
- «Раздача белых слонов», «На каждую концепцию есть контрацепция» и «Старший брат смотрит на тебя» были видны в сообщении. Для добавления внизу страницы нужны исходные GIF или прямые ссылки на них.

## Локальный запуск

Запустите сервер из корня репозитория.

```sh
python3 -m http.server 8080
```

Откройте [http://localhost:8080/](http://localhost:8080/). На GitHub Pages сайт размещён в подпапке `/timofey-wins/`.

## Модели

| Подарок | GLB для просмотра | Размер | Файл релиза |
| --- | --- | ---: | --- |
| Тапки | `assets/models/shoes.glb` | 1 481 920 байт | [tapochki.glb · 142,5 МБ](https://github.com/yuryfurniture2016/timofey-wins/releases/download/v.1.pipiska/tapochki.glb) |
| Башка | `head of-optimized.glb` | 83 996 536 байт | [head.of.glb · 150,9 МБ](https://github.com/yuryfurniture2016/timofey-wins/releases/download/v.1.pipiska/head.of.glb) |
| Костюмчик | `assets/models/suit.glb` | 1 445 228 байт | [GLB · 32,9 МБ](https://github.com/yuryfurniture2016/timofey-wins/releases/download/v.1.pipiska/tripo_pbr_model_fa3e3faf-ad8b-4a44-81b9-c98f3c1d707a_meshopt.5.glb) |

В браузере голова загружается по URL `/timofey-wins/head%20of-optimized.glb` после выбора карточки «Башка». SHA-256 файла в `main` и файла, скачанного с GitHub Pages, совпал.

```text
460f44bfd0e076caba31979649530c04e82b24a6e3f8f463612e31119646458a
```

Постер головы отрендерен из этой модели. При переходе к другому подарку просмотрщик выгружает предыдущую модель. Временный Blob URL освобождается после декодирования. Размеры и SHA-256 скачиваемых файлов релиза проверены в предыдущем прогоне.

## Приёмка

| Проверка | Результат |
| --- | --- |
| Раскладка | Chromium на 375, 390, 430 и 1280 CSS px. Проверены четыре карточки, отсутствие горизонтального скролла, окошко выдачи и favicon. |
| Графика | Проверены новые изображения, GIF, переключатель статичного режима и кадры для reduced motion. |
| Загрузка | На первом экране, в коллекции и в окошке выдачи GLB не запрашиваются. Сцена головы открывается из файла 83 996 536 байт. Тестовая ошибка HTTP показывает постер и кнопку повторной загрузки. |
| 3D | На Linux в Chromium проверены лицо в 3D, поворот модели, полноэкранный режим, Escape и возврат фокуса. Проверены выгрузка головы, открытие двух других моделей и их ссылки скачивания. |
| Safari на физическом iPhone | Отдельный прогон на устройстве остаётся открытым. |

## Скриншоты

- [Первый экран на 390 CSS px](docs/screenshots/mobile-390.webp)
- [Голова в полноэкранном 3D-просмотре](docs/screenshots/3d-390.webp)
- [Roblox Gift Card на 390 CSS px](docs/screenshots/gift-card-390.webp)
- [Страница на 1280 CSS px](docs/screenshots/desktop-1280.webp)
