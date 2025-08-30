
    const pairBox = document.getElementById("pair");
    const submitBtn = document.getElementById("submit");
    const numberInput = document.getElementById("number");

    let isSubmitting = false;
    let isCodeDisplayed = false;

    async function Copy() {
      const codeElement = document.getElementById("code");
      const code = codeElement ? codeElement.innerText : '';
      
      try {
        await navigator.clipboard.writeText(code);
        
        // Visual feedback
        codeElement.innerHTML = '<i class="fas fa-check"></i> COPIED!';
        codeElement.style.color = "var(--neon-blue)";
        codeElement.style.textShadow = "0 0 10px var(--neon-blue)";
        
        // Revert after 2 seconds
        setTimeout(() => {
          codeElement.textContent = code;
          codeElement.style.color = "var(--neon-blue)";
          codeElement.style.textShadow = "0 0 5px var(--neon-blue)";
        }, 2000);
      } catch (err) {
        console.error('Failed to copy: ', err);
        codeElement.innerHTML = '<i class="fas fa-times"></i> COPY FAILED';
        codeElement.style.color = "var(--neon-red)";
      }
    }

    submitBtn.addEventListener("click", async (e) => {
      e.preventDefault();

      if (isCodeDisplayed) {
        alert("Please wait for 2 minutes before requesting a new code.");
        return;
      }

      if (isSubmitting) {
        alert("Please wait for the code before trying to request again.");
        return;
      }

      let raw = numberInput.value.replace(/[^0-9]/g, "");
      if (!raw) {
        pairBox.innerHTML = '<span style="color:var(--neon-red);"><i class="fas fa-exclamation-triangle"></i> ENTER VALID WHATSAPP NUMBER</span>';
      } else if (raw.length < 11) {
        pairBox.innerHTML = '<span style="color:var(--neon-red);"><i class="fas fa-ban"></i> INVALID NUMBER FORMAT</span>';
      } else {
        isSubmitting = true;
        document.querySelector('.loading').style.display = 'flex';

        try {
          let { data } = await axios(`/code?number=${raw}`);
          let code = data.code || "SERVICE_UNAVAILABLE";
          
          // Extract only the 8-letter code
          const pairCode = code.length === 8 ? code : code.match(/[A-Z0-9]{8}/)?.[0] || code;
          
          pairBox.innerHTML = `
            <div style="text-align: center; width: 100%;">
              <div style="margin-bottom: 10px; color: var(--neon-blue);">PAIR CODE:</div>
              <div id="code" onclick="Copy()" style="
                font-size: 1.8rem;
                color: var(--neon-blue);
                cursor: pointer;
                transition: all 0.3s;
                padding: 5px 10px;
                border-radius: 5px;
                background: rgba(0,0,0,0.3);
                font-family: monospace;
                letter-spacing: 2px;
                word-break: break-all;
              ">${pairCode}</div>
              <button id="copyb" onclick="Copy()" style="
                width: 100%;
                height: 40px;
                font-size: 16px;
                color: #000;
                background: linear-gradient(135deg, var(--neon-blue), var(--neon-purple));
                border: none;
                border-radius: 25px;
                cursor: pointer;
                margin-top: 15px;
                transition: background 0.3s ease, transform 0.2s ease-in-out;
                box-shadow: 0 0 10px rgba(0, 255, 255, 0.7);
              ">Copy Code</button>
            </div>
          `;
          isCodeDisplayed = true;
          setTimeout(() => {
            isCodeDisplayed = false;
          }, 120000);
        } catch (err) {
          pairBox.innerHTML = '<span style="color:var(--neon-red);"><i class="fas fa-unlink"></i> CONNECTION ERROR - TRY AGAIN</span>';
        } finally {
          document.querySelector('.loading').style.display = 'none';
          isSubmitting = false;
        }
      }
    });

    // Prevent zooming on mobile devices
    document.addEventListener('gesturestart', function(e) {
      e.preventDefault();
    });

    // Ensure content stays within viewport
    window.addEventListener('resize', function() {
      document.body.style.zoom = Math.min(
        window.innerWidth / 420,
        window.innerHeight / 600,
        1
      );
    });

    // Initial scale calculation
    window.dispatchEvent(new Event('resize'));
  