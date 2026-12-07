CREATE TABLE IF NOT EXISTS requests (
  id SERIAL PRIMARY KEY,
  client_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'In Progress', 'Resolved', 'Rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS status_history (
  id SERIAL PRIMARY KEY,
  request_id INTEGER NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  old_status VARCHAR(20),
  new_status VARCHAR(20) NOT NULL,
  changed_by VARCHAR(100) NOT NULL DEFAULT 'Operator',
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_created_at ON requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_status_history_request_id ON status_history(request_id);

INSERT INTO requests (client_name, email, phone, description, status) VALUES
('Олена Коваль', 'olena.koval@example.com', '+380671112233', 'Не працює особистий кабінет після оновлення пароля', 'New'),
('Максим Бондар', 'm.bondar@example.com', '+380502223344', 'Потрібно оновити реквізити компанії в договорі', 'In Progress'),
('Ірина Мельник', 'iryna.melnyk@example.com', '+380633334455', 'Помилка під час вивантаження акту звірки у PDF', 'New'),
('Андрій Ткаченко', 'a.tkachenko@example.com', '+380934445566', 'Запит на додавання ще одного менеджера до акаунту', 'Resolved'),
('Наталія Шевченко', 'n.shevchenko@example.com', '+380665556677', 'Дублюється платіж у виписці за минулий місяць', 'In Progress'),
('Дмитро Кравченко', 'd.kravchenko@example.com', '+380976667788', 'Не приходять SMS-сповіщення про зміну статусу замовлення', 'New'),
('Софія Павленко', 'sofiya.pavlenko@example.com', '+380687778899', 'Потрібна консультація щодо тарифного плану для команди', 'Resolved'),
('Віктор Савченко', 'v.savchenko@example.com', '+380508889900', 'Повільне завантаження звіту за великий період', 'Rejected'),
('Юлія Поліщук', 'y.polishchuk@example.com', '+380639990011', 'Не коректно відображається адреса доставки в картці клієнта', 'New'),
('Олександр Лисенко', 'o.lysenko@example.com', '+380671010101', 'Прохання змінити контактний номер телефону', 'Resolved'),
('Марія Марченко', 'm.marchenko@example.com', '+380952020202', 'Не вдається прикріпити скан-копію документа формату JPG', 'In Progress'),
('Богдан Руденко', 'b.rudenko@example.com', '+380663030303', 'Питання щодо термінів обробки звернення', 'New'),
('Тетяна Мороз', 't.moroz@example.com', '+380984040404', 'Помилка 500 при спробі зберегти чернетку заявки', 'In Progress'),
('Сергій Олійник', 's.oliinyk@example.com', '+380735050505', 'Потрібен доступ до архівних заявок за 2025 рік', 'New');

INSERT INTO status_history (request_id, old_status, new_status, changed_by)
SELECT id, NULL, status, 'System' FROM requests;