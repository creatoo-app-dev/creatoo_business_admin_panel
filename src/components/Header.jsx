// import React, { useState, useRef, useEffect } from 'react';
// import { Form, InputGroup, Dropdown, Button } from 'react-bootstrap';
// import {
//   Search as SearchIcon,
//   Sun as SunIcon,
//   Moon as MoonIcon,
//   ChevronDown as ChevronDownIcon,
//   X as XIcon,
//   List as ListIcon,
//   Menu as MenuIcon
// } from 'react-feather';
// import './Header.css';

// const Header = ({ toggleSidebar, sidebarOpen, collapsed }) => {
//   const [darkMode, setDarkMode] = useState(false);
//   const [searchOpen, setSearchOpen] = useState(false);
//   const searchRef = useRef(null);

//   const toggleDarkMode = () => {
//     const newDarkMode = !darkMode;
//     setDarkMode(newDarkMode);
//     document.body.setAttribute('data-bs-theme', newDarkMode ? 'dark' : 'light');
//     localStorage.setItem('theme', newDarkMode ? 'dark' : 'light');
//   };

//   const handleSearchClick = (e) => {
//     e.stopPropagation();
//     setSearchOpen(true);
//   };

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (searchRef.current && !searchRef.current.contains(event.target)) {
//         setSearchOpen(false);
//       }
//     };

//     document.addEventListener('mousedown', handleClickOutside);
//     return () => {
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, []);

//   // Load theme preference
//   useEffect(() => {
//     const savedTheme = localStorage.getItem('theme') || 'light';
//     setDarkMode(savedTheme === 'dark');
//     document.body.setAttribute('data-bs-theme', savedTheme);
//   }, []);

//   return (
//     <header className="header">
//       <div className="d-flex align-items-center flex-grow-1">
//         {/* Menu Toggle Button */}
//         <button
//           className="btn header-item me-2 d-lg-none"
//           onClick={toggleSidebar}
//           title="Toggle Menu"
//         >
//           <MenuIcon size={20} style={{ color: 'black' }} />
//         </button>

//         <h4 className="mb-0">Business Admin Panel</h4>
//       </div>

//       <div className="header-right">
//         {/* Search Bar */}
//         <div className="header-search">
//           <div className={`search-box ${searchOpen ? 'show' : ''}`} ref={searchRef}>
//             <InputGroup>
//               <Form.Control
//                 type="text"
//                 className="form-control"
//                 placeholder="Search..."
//                 onClick={handleSearchClick}
//               />
//               <span className="input-group-text">
//                 <SearchIcon size={16} />
//               </span>
//             </InputGroup>
//           </div>
//           <button
//             className="btn header-item"
//             onClick={handleSearchClick}
//             title="Search"
//           >
//             <SearchIcon size={18} />
//           </button>
//         </div>

//         {/* Dark/Light Mode Toggle */}
//         <button
//           className="btn header-item"
//           onClick={toggleDarkMode}
//           title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
//         >
//           {darkMode ? <SunIcon size={18} /> : <MoonIcon size={18} />}
//         </button>

//         {/* User Profile */}
//         <Dropdown className="d-inline-block">
//           <Dropdown.Toggle variant="link" className="btn header-item user text-start d-flex align-items-center">
//             <div className="avatar-sm me-2">
//               <img
//                 src="https://ui-avatars.com/api/?name=Henry+Well&background=556ee6&color=fff"
//                 alt="User Avatar"
//                 className="img-fluid d-block rounded-circle"
//               />
//             </div>
//             <div className="d-none d-lg-inline-block">
//               <div className="fw-medium">Henry Well</div>
//               <div className="text-muted small">Administrator</div>
//             </div>
//             <ChevronDownIcon size={16} className="ms-1 d-none d-lg-inline-block" />
//           </Dropdown.Toggle>
//           <Dropdown.Menu className="dropdown-menu-end">
//             <Dropdown.Item href="#">
//               <ListIcon size={16} className="me-2" />
//               Profile
//             </Dropdown.Item>
//             <Dropdown.Item href="#">
//               <ListIcon size={16} className="me-2" />
//               Settings
//             </Dropdown.Item>
//             <Dropdown.Divider />
//             <Dropdown.Item href="#">
//               <XIcon size={16} className="me-2" />
//               Logout
//             </Dropdown.Item>
//           </Dropdown.Menu>
//         </Dropdown>
//       </div>
//     </header>
//   );
// };

// export default Header;
