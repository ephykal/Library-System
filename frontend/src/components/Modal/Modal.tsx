// import "../../layout/styles/Modal.css";

// interface ModalProps {
//   toggleModal(): void;
//   content: JSX.Element;
// }

// export const Modal: React.FC<ModalProps> = ({ toggleModal, content }) => {
//   return (
//     <div className="modal-bg">
//       <div className="modal">
//         <h5 className="modal-exit" onClick={toggleModal}>
//           X
//         </h5>
//         {content}
//       </div>
//     </div>
//   );
// };

import { useEffect } from "react";
import "../../layout/styles/Modal.css";

interface ModalProps {
  toggleModal(): void;
  content: JSX.Element;
}

export const Modal: React.FC<ModalProps> = ({ toggleModal, content }) => {
  // Close on ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        toggleModal();
      }
    };

    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [toggleModal]);

  // Prevent modal close when clicking inside modal content
  const handleModalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="modal-bg" onClick={toggleModal}>
      <div className="modal" onClick={handleModalClick}>
        <h5 className="modal-exit" onClick={toggleModal}>
          X
        </h5>
        {content}
      </div>
    </div>
  );
};
