import React from "react";
import { Card, CardBody, CardTitle, CardText } from "react-bootstrap";

const Placeholder = ({ title }) => (
  <div className="p-4">
    <Card>
      <CardBody>
        <CardTitle>{title}</CardTitle>
        <CardText>
          This is a placeholder for the {title} page. The actual content will be
          implemented here.
        </CardText>
      </CardBody>
    </Card>
  </div>
);

export default Placeholder;
