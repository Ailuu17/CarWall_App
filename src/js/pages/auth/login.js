export function renderLogin(app, onLogin) {
  app.innerHTML = `
    <section class="auth-card">
      <div class="auth-card__brand">
        <img
          class="auth-card__logo"
          src="${import.meta.env.BASE_URL}assets/logo_cuadrado.jpg"
          alt="CarWall"
        />
        <h1>Iniciar sesión</h1>
      </div>
      <form class="auth-form" id="login-form">
        <label for="email">Correo electrónico</label>
        <input
          id="email"
          name="email"
          type="email"
          autocomplete="email"
          required
        />

        <label for="password">Contraseña</label>
        <input
          id="password"
          name="password"
          type="password"
          autocomplete="current-password"
          required
        />

        <p class="form-status" id="login-status" role="alert"></p>
        <button class="primary-button" type="submit">Iniciar sesión</button>
      </form>
    </section>
  `;

  const form = document.querySelector("#login-form");
  const status = document.querySelector("#login-status");

  form.onsubmit = async (event) => {
    event.preventDefault();
    const submitButton = form.querySelector("button[type='submit']");
    const formData = new FormData(form);

    submitButton.disabled = true;
    status.textContent = "Iniciando sesión...";

    const result = await onLogin({
      email: formData.get("email").trim(),
      password: formData.get("password"),
    });

    submitButton.disabled = false;

    if (!result.success) {
      status.textContent = result.message;
    }
  };
}
